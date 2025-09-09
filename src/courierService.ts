import { CourierQuery, CourierResponse, MapDistance, WeatherData } from './types';
import { MapsService } from './services/mapsService';
import { WeatherService } from './services/weatherService';
import { CacheManager } from './cache';
import { config } from './config';
import { getCityInfo, isMetroCity, stateMapping, weatherDelayRegions } from './data';

export class CourierService {
  private mapsService: MapsService;
  private weatherService: WeatherService;
  private cache: CacheManager;

  constructor() {
    this.cache = new CacheManager();
    this.mapsService = new MapsService(this.cache);
    this.weatherService = new WeatherService(this.cache);
  }

  async processQuery(query: CourierQuery): Promise<CourierResponse> {
    const originCity = this.normalizeCity(query.origin);
    const destinationCity = this.normalizeCity(query.destination);
    
    // Get distance for both rate and ETA calculations
    const distance = await this.mapsService.getDistance(originCity, destinationCity);
    
    // Get weather data for delay calculations
    const originWeather = await this.weatherService.getWeather(originCity);
    const destinationWeather = await this.weatherService.getWeather(destinationCity);
    
    // Parse pickup time
    const pickupTime = query.pickupTime ? new Date(query.pickupTime) : new Date();
    
    // Calculate rate
    const rateInfo = this.calculateRate(originCity, destinationCity, distance.distance_km, query.weight || 0);
    
    // Calculate ETA
    const etaInfo = this.calculateETA(
      originCity, 
      destinationCity, 
      distance, 
      pickupTime, 
      query.mode,
      originWeather,
      destinationWeather,
      query.userMentionedWeather
    );

    return {
      intent: query.intent,
      mode: query.mode,
      origin_city: originCity,
      destination_city: destinationCity,
      distance_km: distance.distance_km,
      pickup_time: pickupTime.toISOString().slice(0, 16).replace('T', ' '),
      base_days_or_hours: etaInfo.baseDaysOrHours,
      weather_delay_days: etaInfo.weatherDelayDays,
      final_eta: etaInfo.finalETA.toISOString().slice(0, 16).replace('T', ' '),
      rate_per_kg_inr: rateInfo.ratePerKg,
      weight_kg: query.weight || 0,
      total_charge_inr: rateInfo.totalCharge,
      surcharges: rateInfo.surcharges
    };
  }

  private normalizeCity(city: string): string {
    // Simple normalization - in real implementation, this would use the dataset
    const normalized = city.trim().toLowerCase();
    const cityMap: { [key: string]: string } = {
      'new delhi': 'Delhi',
      'bombay': 'Mumbai',
      'bangalore': 'Bengaluru',
      'madras': 'Chennai',
      'calcutta': 'Kolkata'
    };
    
    return cityMap[normalized] || city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();
  }

  private calculateRate(origin: string, destination: string, distanceKm: number, weight: number) {
    // Check known lanes first
    const laneKey = `${origin}-${destination}`;
    let ratePerKg = config.rates.knownLanes[laneKey as keyof typeof config.rates.knownLanes];
    
    if (!ratePerKg) {
      // Use fallback rates based on distance
      if (distanceKm <= 300) {
        ratePerKg = config.rates.fallbackRates['0-300'];
      } else if (distanceKm <= 700) {
        ratePerKg = config.rates.fallbackRates['301-700'];
      } else if (distanceKm <= 1200) {
        ratePerKg = config.rates.fallbackRates['701-1200'];
      } else {
        ratePerKg = config.rates.fallbackRates['1201+'];
      }
    }

    const baseCharge = ratePerKg * weight;
    const surcharges: string[] = [];
    let totalCharge = baseCharge;

    // Add ODA surcharge if destination is non-metro
    if (!isMetroCity(destination)) {
      totalCharge += config.rates.odaSurcharge;
      surcharges.push('ODA');
    }

    return {
      ratePerKg,
      totalCharge,
      surcharges
    };
  }

  private calculateETA(
    origin: string,
    destination: string,
    distance: MapDistance,
    pickupTime: Date,
    mode: 'road' | 'air',
    originWeather: WeatherData,
    destinationWeather: WeatherData,
    userMentionedWeather?: { rain?: boolean; heavyRain?: boolean }
  ) {
    let baseDays = 0;
    let baseHours = 0;
    let baseDaysOrHours = '';
    let cutoffDelayDays = 0;

    if (mode === 'road') {
      // Road transit calculation
      baseDays = Math.ceil(distance.distance_km / config.transit.roadSpeed);
      baseDaysOrHours = `${baseDays}d road`;

      // Check pickup cutoff - if after 16:00, transit starts next day
      if (pickupTime.getHours() > config.transit.roadCutoff) {
        cutoffDelayDays = 1;
      }
    } else {
      // Air transit calculation
      const originIsMetro = isMetroCity(origin);
      const destinationIsMetro = isMetroCity(destination);

      if (originIsMetro && destinationIsMetro) {
        baseHours = config.transit.airTransit.metroToMetro;
      } else if (originIsMetro || destinationIsMetro) {
        baseHours = config.transit.airTransit.metroToNonMetro;
      } else {
        baseHours = config.transit.airTransit.nonMetroToNonMetro;
      }

      baseDaysOrHours = `${baseHours}h air`;

      // Check air cutoff - if after 14:00, transit starts next day
      if (pickupTime.getHours() > config.transit.airCutoff) {
        cutoffDelayDays = 1;
      }
    }

    // Calculate weather delays
    const weatherDelayDays = this.calculateWeatherDelay(
      origin,
      destination,
      originWeather,
      destinationWeather,
      userMentionedWeather
    );

    // Calculate final ETA
    // Start with pickup time, then add cutoff delay, base transit time, and weather delays
    const transitStartDate = new Date(pickupTime);
    if (cutoffDelayDays > 0) {
      transitStartDate.setDate(transitStartDate.getDate() + cutoffDelayDays);
      // Reset time to start of business day for next day transit
      transitStartDate.setHours(9, 0, 0, 0);
    }

    const finalETA = new Date(transitStartDate);
    finalETA.setDate(finalETA.getDate() + baseDays + weatherDelayDays);
    
    if (baseHours > 0) {
      finalETA.setHours(finalETA.getHours() + baseHours);
    }

    return {
      baseDaysOrHours,
      weatherDelayDays,
      finalETA
    };
  }

  private calculateWeatherDelay(
    origin: string,
    destination: string,
    originWeather: WeatherData,
    destinationWeather: WeatherData,
    userMentionedWeather?: { rain?: boolean; heavyRain?: boolean }
  ): number {
    let delayDays = 0;

    // Check if user explicitly mentioned weather conditions
    const hasRain = userMentionedWeather?.rain || 
                   this.weatherService.hasRain(originWeather) || 
                   this.weatherService.hasRain(destinationWeather);
    
    const hasHeavyRain = userMentionedWeather?.heavyRain ||
                        this.weatherService.hasHeavyRain(originWeather) ||
                        this.weatherService.hasHeavyRain(destinationWeather);

    // Get states for origin and destination
    const originState = stateMapping[origin] || '';
    const destinationState = stateMapping[destination] || '';

    // Check heavy rain conditions first (higher priority)
    if (hasHeavyRain) {
      const affectedByHeavyRain = weatherDelayRegions.heavyRainAffected.some(state =>
        state === originState || state === destinationState
      );
      if (affectedByHeavyRain) {
        delayDays += 2;
      }
    }
    // Check regular rain conditions
    else if (hasRain) {
      const affectedByRain = weatherDelayRegions.rainAffected.some(state =>
        state === originState || state === destinationState
      );
      if (affectedByRain) {
        delayDays += 1;
      }
    }

    return delayDays;
  }

  // Initialize cache with fallback data for demo
  initializeFallbackData(): void {
    this.cache.populateFallbackData();
  }
}

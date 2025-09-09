"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CourierService = void 0;
const mapsService_1 = require("./services/mapsService");
const weatherService_1 = require("./services/weatherService");
const cache_1 = require("./cache");
const config_1 = require("./config");
const data_1 = require("./data");
class CourierService {
    constructor() {
        this.cache = new cache_1.CacheManager();
        this.mapsService = new mapsService_1.MapsService(this.cache);
        this.weatherService = new weatherService_1.WeatherService(this.cache);
    }
    async processQuery(query) {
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
        const etaInfo = this.calculateETA(originCity, destinationCity, distance, pickupTime, query.mode, originWeather, destinationWeather, query.userMentionedWeather);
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
    normalizeCity(city) {
        // Simple normalization - in real implementation, this would use the dataset
        const normalized = city.trim().toLowerCase();
        const cityMap = {
            'new delhi': 'Delhi',
            'bombay': 'Mumbai',
            'bangalore': 'Bengaluru',
            'madras': 'Chennai',
            'calcutta': 'Kolkata'
        };
        return cityMap[normalized] || city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();
    }
    calculateRate(origin, destination, distanceKm, weight) {
        // Check known lanes first
        const laneKey = `${origin}-${destination}`;
        let ratePerKg = config_1.config.rates.knownLanes[laneKey];
        if (!ratePerKg) {
            // Use fallback rates based on distance
            if (distanceKm <= 300) {
                ratePerKg = config_1.config.rates.fallbackRates['0-300'];
            }
            else if (distanceKm <= 700) {
                ratePerKg = config_1.config.rates.fallbackRates['301-700'];
            }
            else if (distanceKm <= 1200) {
                ratePerKg = config_1.config.rates.fallbackRates['701-1200'];
            }
            else {
                ratePerKg = config_1.config.rates.fallbackRates['1201+'];
            }
        }
        const baseCharge = ratePerKg * weight;
        const surcharges = [];
        let totalCharge = baseCharge;
        // Add ODA surcharge if destination is non-metro
        if (!(0, data_1.isMetroCity)(destination)) {
            totalCharge += config_1.config.rates.odaSurcharge;
            surcharges.push('ODA');
        }
        return {
            ratePerKg,
            totalCharge,
            surcharges
        };
    }
    calculateETA(origin, destination, distance, pickupTime, mode, originWeather, destinationWeather, userMentionedWeather) {
        let baseDays = 0;
        let baseHours = 0;
        let baseDaysOrHours = '';
        if (mode === 'road') {
            // Road transit calculation
            baseDays = Math.ceil(distance.distance_km / config_1.config.transit.roadSpeed);
            baseDaysOrHours = `${baseDays}d road`;
            // Check pickup cutoff
            if (pickupTime.getHours() > config_1.config.transit.roadCutoff) {
                baseDays += 1;
            }
        }
        else {
            // Air transit calculation
            const originIsMetro = (0, data_1.isMetroCity)(origin);
            const destinationIsMetro = (0, data_1.isMetroCity)(destination);
            if (originIsMetro && destinationIsMetro) {
                baseHours = config_1.config.transit.airTransit.metroToMetro;
            }
            else if (originIsMetro || destinationIsMetro) {
                baseHours = config_1.config.transit.airTransit.metroToNonMetro;
            }
            else {
                baseHours = config_1.config.transit.airTransit.nonMetroToNonMetro;
            }
            baseDaysOrHours = `${baseHours}h air`;
            // Check air cutoff
            if (pickupTime.getHours() > config_1.config.transit.airCutoff) {
                baseDays += 1;
            }
        }
        // Calculate weather delays
        const weatherDelayDays = this.calculateWeatherDelay(origin, destination, originWeather, destinationWeather, userMentionedWeather);
        // Calculate final ETA
        const finalETA = new Date(pickupTime);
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
    calculateWeatherDelay(origin, destination, originWeather, destinationWeather, userMentionedWeather) {
        let delayDays = 0;
        // Check if user explicitly mentioned weather conditions
        const hasRain = userMentionedWeather?.rain ||
            this.weatherService.hasRain(originWeather) ||
            this.weatherService.hasRain(destinationWeather);
        const hasHeavyRain = userMentionedWeather?.heavyRain ||
            this.weatherService.hasHeavyRain(originWeather) ||
            this.weatherService.hasHeavyRain(destinationWeather);
        // Get states for origin and destination
        const originState = data_1.stateMapping[origin] || '';
        const destinationState = data_1.stateMapping[destination] || '';
        // Check heavy rain conditions first (higher priority)
        if (hasHeavyRain) {
            const affectedByHeavyRain = data_1.weatherDelayRegions.heavyRainAffected.some(state => state === originState || state === destinationState);
            if (affectedByHeavyRain) {
                delayDays += 2;
            }
        }
        // Check regular rain conditions
        else if (hasRain) {
            const affectedByRain = data_1.weatherDelayRegions.rainAffected.some(state => state === originState || state === destinationState);
            if (affectedByRain) {
                delayDays += 1;
            }
        }
        return delayDays;
    }
    // Initialize cache with fallback data for demo
    initializeFallbackData() {
        this.cache.populateFallbackData();
    }
}
exports.CourierService = CourierService;

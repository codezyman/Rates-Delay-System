export interface CourierQuery {
  intent: 'rate' | 'eta' | 'both';
  mode: 'road' | 'air';
  origin: string;
  destination: string;
  weight?: number;
  pickupTime?: string;
  userMentionedWeather?: {
    rain?: boolean;
    heavyRain?: boolean;
  };
}

export interface CourierResponse {
  intent: 'rate' | 'eta' | 'both';
  mode: 'road' | 'air';
  origin_city: string;
  destination_city: string;
  distance_km: number;
  pickup_time: string;
  base_days_or_hours: string;
  weather_delay_days: number;
  final_eta: string;
  rate_per_kg_inr: number;
  weight_kg: number;
  total_charge_inr: number;
  surcharges: string[];
}

export interface MapDistance {
  origin: string;
  destination: string;
  distance_km: number;
  duration_hours: number;
}

export interface WeatherData {
  city: string;
  description: string;
  main: string;
  temperature: number;
}

export interface CacheData {
  distances: MapDistance[];
  weather: WeatherData[];
  lastUpdated: string;
}

export interface CityData {
  name: string;
  isMetro: boolean;
  state: string;
  pincode?: string;
}

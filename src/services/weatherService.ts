import axios from 'axios';
import { config } from '../config';
import { WeatherData } from '../types';
import { CacheManager } from '../cache';

export class WeatherService {
  private cache: CacheManager;

  constructor(cache: CacheManager) {
    this.cache = cache;
  }

  async getWeather(city: string): Promise<WeatherData> {
    // Check cache first
    const cached = this.cache.getWeather(city);
    if (cached) {
      return cached;
    }

    // Try OpenWeather API
    if (config.weather.apiKey) {
      try {
        const result = await this.getOpenWeatherData(city);
        this.cache.setWeather(result);
        return result;
      } catch (error) {
        console.warn('OpenWeather API failed:', error);
      }
    }

    // Fallback to mock weather data
    const fallback = this.getFallbackWeather(city);
    this.cache.setWeather(fallback);
    return fallback;
  }

  private async getOpenWeatherData(city: string): Promise<WeatherData> {
    const url = `${config.weather.baseUrl}/weather`;
    const response = await axios.get(url, {
      params: {
        q: `${city},IN`,
        appid: config.weather.apiKey,
        units: 'metric'
      }
    });

    const data = response.data;
    return {
      city,
      description: data.weather[0].description,
      main: data.weather[0].main,
      temperature: data.main.temp
    };
  }

  private getFallbackWeather(city: string): WeatherData {
    // Mock weather data for demo purposes
    const weatherPatterns: { [key: string]: WeatherData } = {
      'delhi': { city: 'Delhi', description: 'clear sky', main: 'Clear', temperature: 25 },
      'mumbai': { city: 'Mumbai', description: 'light rain', main: 'Rain', temperature: 28 },
      'bengaluru': { city: 'Bengaluru', description: 'partly cloudy', main: 'Clouds', temperature: 22 },
      'chennai': { city: 'Chennai', description: 'sunny', main: 'Clear', temperature: 30 },
      'kolkata': { city: 'Kolkata', description: 'overcast', main: 'Clouds', temperature: 26 },
      'hyderabad': { city: 'Hyderabad', description: 'clear sky', main: 'Clear', temperature: 27 },
      'pune': { city: 'Pune', description: 'light rain', main: 'Rain', temperature: 24 },
      'ludhiana': { city: 'Ludhiana', description: 'heavy rain', main: 'Rain', temperature: 20 },
      'ahmedabad': { city: 'Ahmedabad', description: 'partly cloudy', main: 'Clouds', temperature: 29 },
      'srinagar': { city: 'Srinagar', description: 'raining', main: 'Rain', temperature: 15 },
      'guwahati': { city: 'Guwahati', description: 'heavy rain', main: 'Rain', temperature: 24 },
      'kochi': { city: 'Kochi', description: 'heavy rain', main: 'Rain', temperature: 26 }
    };

    const key = city.toLowerCase();
    return weatherPatterns[key] || {
      city,
      description: 'clear sky',
      main: 'Clear',
      temperature: 25
    };
  }

  hasRain(weather: WeatherData): boolean {
    const description = weather.description.toLowerCase();
    return description.includes('rain') || description.includes('drizzle');
  }

  hasHeavyRain(weather: WeatherData): boolean {
    const description = weather.description.toLowerCase();
    return description.includes('heavy rain') || 
           description.includes('thunderstorm') ||
           description.includes('extreme rain');
  }
}

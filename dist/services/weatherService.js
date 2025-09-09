"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WeatherService = void 0;
const axios_1 = __importDefault(require("axios"));
const config_1 = require("../config");
class WeatherService {
    constructor(cache) {
        this.cache = cache;
    }
    async getWeather(city) {
        // Check cache first
        const cached = this.cache.getWeather(city);
        if (cached) {
            return cached;
        }
        // Try OpenWeather API
        if (config_1.config.weather.apiKey) {
            try {
                const result = await this.getOpenWeatherData(city);
                this.cache.setWeather(result);
                return result;
            }
            catch (error) {
                console.warn('OpenWeather API failed:', error);
            }
        }
        // Fallback to mock weather data
        const fallback = this.getFallbackWeather(city);
        this.cache.setWeather(fallback);
        return fallback;
    }
    async getOpenWeatherData(city) {
        const url = `${config_1.config.weather.baseUrl}/weather`;
        const response = await axios_1.default.get(url, {
            params: {
                q: `${city},IN`,
                appid: config_1.config.weather.apiKey,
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
    getFallbackWeather(city) {
        // Mock weather data for demo purposes
        const weatherPatterns = {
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
    hasRain(weather) {
        const description = weather.description.toLowerCase();
        return description.includes('rain') || description.includes('drizzle');
    }
    hasHeavyRain(weather) {
        const description = weather.description.toLowerCase();
        return description.includes('heavy rain') ||
            description.includes('thunderstorm') ||
            description.includes('extreme rain');
    }
}
exports.WeatherService = WeatherService;

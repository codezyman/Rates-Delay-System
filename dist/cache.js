"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CacheManager = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const CACHE_FILE = path_1.default.join(__dirname, '..', 'cache.json');
class CacheManager {
    constructor() {
        this.cache = this.loadCache();
    }
    loadCache() {
        try {
            if (fs_1.default.existsSync(CACHE_FILE)) {
                const data = fs_1.default.readFileSync(CACHE_FILE, 'utf8');
                return JSON.parse(data);
            }
        }
        catch (error) {
            console.warn('Failed to load cache:', error);
        }
        return {
            distances: [],
            weather: [],
            lastUpdated: new Date().toISOString()
        };
    }
    saveCache() {
        try {
            fs_1.default.writeFileSync(CACHE_FILE, JSON.stringify(this.cache, null, 2));
        }
        catch (error) {
            console.warn('Failed to save cache:', error);
        }
    }
    getDistance(origin, destination) {
        const key1 = `${origin.toLowerCase()}-${destination.toLowerCase()}`;
        const key2 = `${destination.toLowerCase()}-${origin.toLowerCase()}`;
        return this.cache.distances.find(d => `${d.origin.toLowerCase()}-${d.destination.toLowerCase()}` === key1 ||
            `${d.origin.toLowerCase()}-${d.destination.toLowerCase()}` === key2) || null;
    }
    setDistance(distance) {
        // Remove existing entry if any
        this.cache.distances = this.cache.distances.filter(d => !(d.origin.toLowerCase() === distance.origin.toLowerCase() &&
            d.destination.toLowerCase() === distance.destination.toLowerCase()) &&
            !(d.origin.toLowerCase() === distance.destination.toLowerCase() &&
                d.destination.toLowerCase() === distance.origin.toLowerCase()));
        this.cache.distances.push(distance);
        this.cache.lastUpdated = new Date().toISOString();
        this.saveCache();
    }
    getWeather(city) {
        const now = new Date();
        const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
        return this.cache.weather.find(w => w.city.toLowerCase() === city.toLowerCase() &&
            new Date(this.cache.lastUpdated) > oneHourAgo) || null;
    }
    setWeather(weather) {
        // Remove existing entry for the city
        this.cache.weather = this.cache.weather.filter(w => w.city.toLowerCase() !== weather.city.toLowerCase());
        this.cache.weather.push(weather);
        this.cache.lastUpdated = new Date().toISOString();
        this.saveCache();
    }
    // Populate cache with fallback data for demo purposes
    populateFallbackData() {
        const fallbackDistances = [
            { origin: 'Delhi', destination: 'Mumbai', distance_km: 1400, duration_hours: 31 },
            { origin: 'Mumbai', destination: 'Ludhiana', distance_km: 1200, duration_hours: 27 },
            { origin: 'Chennai', destination: 'Bengaluru', distance_km: 350, duration_hours: 8 },
            { origin: 'Delhi', destination: 'Bengaluru', distance_km: 2100, duration_hours: 47 },
            { origin: 'Mumbai', destination: 'Chennai', distance_km: 1300, duration_hours: 29 },
            { origin: 'Delhi', destination: 'Chennai', distance_km: 2200, duration_hours: 49 },
            { origin: 'Kolkata', destination: 'Mumbai', distance_km: 2000, duration_hours: 44 },
            { origin: 'Hyderabad', destination: 'Mumbai', distance_km: 700, duration_hours: 16 },
            { origin: 'Pune', destination: 'Delhi', distance_km: 1500, duration_hours: 33 },
            { origin: 'Ahmedabad', destination: 'Delhi', distance_km: 950, duration_hours: 21 }
        ];
        const fallbackWeather = [
            { city: 'Delhi', description: 'clear sky', main: 'Clear', temperature: 25 },
            { city: 'Mumbai', description: 'light rain', main: 'Rain', temperature: 28 },
            { city: 'Bengaluru', description: 'partly cloudy', main: 'Clouds', temperature: 22 },
            { city: 'Chennai', description: 'sunny', main: 'Clear', temperature: 30 },
            { city: 'Kolkata', description: 'overcast', main: 'Clouds', temperature: 26 },
            { city: 'Hyderabad', description: 'clear sky', main: 'Clear', temperature: 27 },
            { city: 'Pune', description: 'light rain', main: 'Rain', temperature: 24 },
            { city: 'Ludhiana', description: 'heavy rain', main: 'Rain', temperature: 20 }
        ];
        fallbackDistances.forEach(d => this.setDistance(d));
        fallbackWeather.forEach(w => this.setWeather(w));
    }
}
exports.CacheManager = CacheManager;

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MapsService = void 0;
const axios_1 = __importDefault(require("axios"));
const config_1 = require("../config");
class MapsService {
    constructor(cache) {
        this.cache = cache;
    }
    async getDistance(origin, destination) {
        // Check cache first
        const cached = this.cache.getDistance(origin, destination);
        if (cached) {
            return cached;
        }
        // Try MapmyIndia API first
        if (config_1.config.maps.apiKey) {
            try {
                const result = await this.getMapmyIndiaDistance(origin, destination);
                this.cache.setDistance(result);
                return result;
            }
            catch (error) {
                console.warn('MapmyIndia API failed:', error);
            }
        }
        // Fallback to Google Maps API
        if (config_1.config.maps.googleApiKey) {
            try {
                const result = await this.getGoogleMapsDistance(origin, destination);
                this.cache.setDistance(result);
                return result;
            }
            catch (error) {
                console.warn('Google Maps API failed:', error);
            }
        }
        // Fallback to estimated distance
        const estimated = this.getEstimatedDistance(origin, destination);
        this.cache.setDistance(estimated);
        return estimated;
    }
    async getMapmyIndiaDistance(origin, destination) {
        const url = `${config_1.config.maps.baseUrl}/route_adv/driving/${origin};${destination}`;
        const response = await axios_1.default.get(url, {
            params: {
                key: config_1.config.maps.apiKey
            }
        });
        const route = response.data.routes[0];
        return {
            origin,
            destination,
            distance_km: Math.round(route.distance / 1000),
            duration_hours: Math.round(route.duration / 3600)
        };
    }
    async getGoogleMapsDistance(origin, destination) {
        const url = 'https://maps.googleapis.com/maps/api/distancematrix/json';
        const response = await axios_1.default.get(url, {
            params: {
                origins: origin,
                destinations: destination,
                key: config_1.config.maps.googleApiKey,
                units: 'metric'
            }
        });
        const element = response.data.rows[0].elements[0];
        return {
            origin,
            destination,
            distance_km: Math.round(element.distance.value / 1000),
            duration_hours: Math.round(element.duration.value / 3600)
        };
    }
    getEstimatedDistance(origin, destination) {
        // Rough distance estimates between major Indian cities
        const distances = {
            'delhi-mumbai': 1400,
            'mumbai-delhi': 1400,
            'mumbai-ludhiana': 1200,
            'ludhiana-mumbai': 1200,
            'chennai-bengaluru': 350,
            'bengaluru-chennai': 350,
            'delhi-bengaluru': 2100,
            'bengaluru-delhi': 2100,
            'delhi-chennai': 2200,
            'chennai-delhi': 2200,
            'mumbai-chennai': 1300,
            'chennai-mumbai': 1300,
            'kolkata-mumbai': 2000,
            'mumbai-kolkata': 2000,
            'hyderabad-mumbai': 700,
            'mumbai-hyderabad': 700,
            'pune-delhi': 1500,
            'delhi-pune': 1500,
            'ahmedabad-delhi': 950,
            'delhi-ahmedabad': 950
        };
        const key = `${origin.toLowerCase()}-${destination.toLowerCase()}`;
        const distance = distances[key] || 800; // Default fallback
        return {
            origin,
            destination,
            distance_km: distance,
            duration_hours: Math.round(distance / 60) // Assuming 60 km/h average
        };
    }
}
exports.MapsService = MapsService;

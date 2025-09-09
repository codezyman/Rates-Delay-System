"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.config = {
    maps: {
        apiKey: process.env.MAP_API_KEY || '',
        baseUrl: process.env.MAP_BASE_URL || 'https://apis.mapmyindia.com/advancedmaps/v1',
        googleApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
        orsApiKey: process.env.ORS_API_KEY || ''
    },
    weather: {
        apiKey: process.env.WEATHER_API_KEY || '',
        baseUrl: process.env.WEATHER_BASE_URL || 'https://api.openweathermap.org/data/2.5'
    },
    rates: {
        knownLanes: {
            'Delhi-Mumbai': 28,
            'Mumbai-Delhi': 28,
            'Mumbai-Ludhiana': 26,
            'Ludhiana-Mumbai': 26,
            'Chennai-Bengaluru': 16,
            'Bengaluru-Chennai': 16
        },
        fallbackRates: {
            '0-300': 15,
            '301-700': 20,
            '701-1200': 26,
            '1201+': 30
        },
        odaSurcharge: 200
    },
    transit: {
        roadSpeed: 450, // km/day
        roadCutoff: 16, // 4 PM
        airCutoff: 14, // 2 PM
        airTransit: {
            metroToMetro: 24, // hours
            metroToNonMetro: 36,
            nonMetroToNonMetro: 48
        }
    }
};

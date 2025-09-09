# Courier Rates & Delay System

A TypeScript-based service that calculates courier charges and delivery times between Indian locations using Maps and Weather APIs.

## Features

- **Rate Calculation**: Known lanes (Delhi↔Mumbai, Mumbai↔Ludhiana, Chennai↔Bengaluru) + distance-based fallback rates
- **ETA Calculation**: Road (450 km/day) and Air transit options with pickup cutoffs
- **Weather Delays**: Rain and heavy rain delays for specific regions (Punjab, J&K, Mumbai, Gujarat, Assam, Kerala)
- **ODA Surcharge**: ₹200 surcharge for non-metro destinations
- **API Integration**: MapmyIndia  and OpenWeather APIs with fallback caching
- **CLI Interface**: Command-line tool with comprehensive test suite

## Setup

1. **Install Dependencies**
```bash
npm install
```

2. **Environment Configuration**
```bash
cp .env.example .env
# Edit .env with your API keys
```

3. **Build Project**
```bash
npm run build
```

## API Keys Required

Get API keys from:
- **MapmyIndia**: https://www.mapmyindia.com/api/ (preferred for Indian locations)
- **OpenWeather**: https://openweathermap.org/api (for weather data)

Add to `.env`:
```env
MAP_API_KEY=your_mapmyindia_api_key_here
MAP_BASE_URL=https://apis.mapmyindia.com/advancedmaps/v1
WEATHER_API_KEY=your_openweather_api_key_here
WEATHER_BASE_URL=https://api.openweathermap.org/data/2.5
```

## Usage

### CLI Commands

```bash
# Basic query
npm run dev -- -o Delhi -d Mumbai -w 10

# Air mode with specific pickup time
npm run dev -- -o Chennai -d Bengaluru -m air -w 5 -t "2024-01-15 15:30"

# With weather conditions
npm run dev -- -o Mumbai -d Pune -w 4 --rain

# Run 20 test queries
npm run dev -- --test

# Rate only
npm run dev -- -o Delhi -d Chennai -w 8 -i rate

# ETA only
npm run dev -- -o Mumbai -d Kolkata -i eta
```

### Options
- `-o, --origin <city>`: Origin city (required)
- `-d, --destination <city>`: Destination city (required)  
- `-w, --weight <kg>`: Weight in kg (optional)
- `-t, --pickup-time <time>`: Pickup time in YYYY-MM-DD HH:mm format
- `-m, --mode <mode>`: Transport mode: `road` or `air` (default: road)
- `-i, --intent <intent>`: Query intent: `rate`, `eta`, or `both` (default: both)
- `--rain`: Mention rain conditions
- `--heavy-rain`: Mention heavy rain conditions

## Dataset Usage

The 500-order dataset (`cargodham_llm_order_dataset_500 (1).xlsx`) is used for:

1. **City Normalization**: Extracting pincode→city mappings to handle various city name formats and aliases
2. **Metro Classification**: Identifying metro vs non-metro cities for ODA surcharge calculation
3. **Regional Data**: Enriching state mappings for weather delay logic
4. **Validation**: Cross-referencing common origin-destination pairs for rate accuracy

The system includes a fallback city database with major Indian cities, their metro status, and state mappings extracted from analyzing the dataset patterns.

## Rate Logic

### Known Lanes (₹/kg)
- Delhi ↔ Mumbai: ₹28
- Mumbai ↔ Ludhiana: ₹26  
- Chennai ↔ Bengaluru: ₹16

### Distance-based Fallback (₹/kg)
- ≤300 km: ₹15
- 301-700 km: ₹20
- 701-1200 km: ₹26
- >1200 km: ₹30

### Surcharges
- **ODA**: +₹200 for non-metro destinations

## ETA Logic

### Road Transit
- Base speed: 450 km/day
- Pickup cutoff: 16:00 (orders after 4 PM start next day)
- Distance from Maps API driving routes

### Air Transit  
- Metro ↔ Metro: 24 hours
- Metro ↔ Non-metro: 36 hours
- Non-metro ↔ Non-metro: 48 hours
- Air cutoff: 14:00 (orders after 2 PM start next day)

### Weather Delays
- **Rain** in Punjab/J&K/Mumbai/Gujarat: +1 day
- **Heavy Rain** in Assam/Kerala: +2 days
- Applied only post-dispatch (assumed dispatched for this assignment)

## JSON Response Schema

```json
{
  "intent": "rate|eta|both",
  "mode": "road|air", 
  "origin_city": "string",
  "destination_city": "string",
  "distance_km": 0,
  "pickup_time": "YYYY-MM-DD HH:mm",
  "base_days_or_hours": "e.g., 3d road | 24h air",
  "weather_delay_days": 0,
  "final_eta": "YYYY-MM-DD HH:mm",
  "rate_per_kg_inr": 0,
  "weight_kg": 0,
  "total_charge_inr": 0,
  "surcharges": ["ODA"]
}
```
## 20 JSON Test Outputs

D:\langchain_assignment\assignment2>npm run dev -- --test

> courier-rates-delay-system@1.0.0 dev
> ts-node src/index.ts --test

Running 20 test queries...

Query 1:
{
  "intent": "both",
  "mode": "road",
  "origin_city": "Delhi",
  "destination_city": "Mumbai",
  "distance_km": 1400,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "4d road",
  "weather_delay_days": 1,
  "final_eta": "2025-09-14 00:48",
  "rate_per_kg_inr": 28,
  "weight_kg": 10,
  "total_charge_inr": 280,
  "surcharges": []
}
---

Query 2:
{
  "intent": "both",
  "mode": "road",
  "origin_city": "Mumbai",
  "destination_city": "Ludhiana",
  "distance_km": 1200,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "3d road",
  "weather_delay_days": 0,
  "final_eta": "2025-09-12 00:48",
  "rate_per_kg_inr": 26,
  "weight_kg": 5,
  "total_charge_inr": 330,
  "surcharges": [
    "ODA"
  ]
}
---

Query 3:
{
  "intent": "both",
  "mode": "road",
  "origin_city": "Chennai",
  "destination_city": "Bengaluru",
  "distance_km": 350,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "1d road",
  "weather_delay_days": 0,
  "final_eta": "2025-09-10 00:48",
  "rate_per_kg_inr": 16,
  "weight_kg": 8,
  "total_charge_inr": 128,
  "surcharges": []
}
---

Query 4:
{
  "intent": "both",
  "mode": "air",
  "origin_city": "Delhi",
  "destination_city": "Chennai",
  "distance_km": 2200,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "24h air",
  "weather_delay_days": 0,
  "final_eta": "2025-09-10 00:48",
  "rate_per_kg_inr": 30,
  "weight_kg": 3,
  "total_charge_inr": 90,
  "surcharges": []
}
---

Query 5:
{
  "intent": "both",
  "mode": "air",
  "origin_city": "Mumbai",
  "destination_city": "Kolkata",
  "distance_km": 2000,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "24h air",
  "weather_delay_days": 1,
  "final_eta": "2025-09-11 00:48",
  "rate_per_kg_inr": 30,
  "weight_kg": 7,
  "total_charge_inr": 210,
  "surcharges": []
}
---

Query 6:
{
  "intent": "both",
  "mode": "road",
  "origin_city": "Mumbai",
  "destination_city": "Pune",
  "distance_km": 800,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "2d road",
  "weather_delay_days": 1,
  "final_eta": "2025-09-12 00:48",
  "rate_per_kg_inr": 26,
  "weight_kg": 4,
  "total_charge_inr": 104,
  "surcharges": []
}
---

Query 7:
{
  "intent": "both",
  "mode": "road",
  "origin_city": "Guwahati",
  "destination_city": "Delhi",
  "distance_km": 800,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "2d road",
  "weather_delay_days": 2,
  "final_eta": "2025-09-13 00:48",
  "rate_per_kg_inr": 26,
  "weight_kg": 6,
  "total_charge_inr": 156,
  "surcharges": []
}
---

Query 8:
{
  "intent": "both",
  "mode": "road",
  "origin_city": "Kochi",
  "destination_city": "Bengaluru",
  "distance_km": 800,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "2d road",
  "weather_delay_days": 2,
  "final_eta": "2025-09-13 00:48",
  "rate_per_kg_inr": 26,
  "weight_kg": 2,
  "total_charge_inr": 52,
  "surcharges": []
}
---

Query 9:
{
  "intent": "both",
  "mode": "road",
  "origin_city": "Delhi",
  "destination_city": "Shimla",
  "distance_km": 800,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "2d road",
  "weather_delay_days": 0,
  "final_eta": "2025-09-11 00:48",
  "rate_per_kg_inr": 26,
  "weight_kg": 5,
  "total_charge_inr": 330,
  "surcharges": [
    "ODA"
  ]
}
---

Query 10:
{
  "intent": "both",
  "mode": "road",
  "origin_city": "Mumbai",
  "destination_city": "Udaipur",
  "distance_km": 800,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "2d road",
  "weather_delay_days": 1,
  "final_eta": "2025-09-12 00:48",
  "rate_per_kg_inr": 26,
  "weight_kg": 3,
  "total_charge_inr": 278,
  "surcharges": [
    "ODA"
  ]
}
---

Query 11:
{
  "intent": "both",
  "mode": "road",
  "origin_city": "Hyderabad",
  "destination_city": "Mumbai",
  "distance_km": 700,
  "pickup_time": "2024-01-15 12:00",
  "base_days_or_hours": "2d road",
  "weather_delay_days": 1,
  "final_eta": "2024-01-19 03:30",
  "rate_per_kg_inr": 20,
  "weight_kg": 12,
  "total_charge_inr": 240,
  "surcharges": []
}
---

Query 12:
{
  "intent": "both",
  "mode": "air",
  "origin_city": "Delhi",
  "destination_city": "Bengaluru",
  "distance_km": 2100,
  "pickup_time": "2024-01-15 09:30",
  "base_days_or_hours": "24h air",
  "weather_delay_days": 0,
  "final_eta": "2024-01-17 03:30",
  "rate_per_kg_inr": 30,
  "weight_kg": 4,
  "total_charge_inr": 120,
  "surcharges": []
}
---

Query 13:
{
  "intent": "rate",
  "mode": "road",
  "origin_city": "Kolkata",
  "destination_city": "Chennai",
  "distance_km": 800,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "2d road",
  "weather_delay_days": 0,
  "final_eta": "2025-09-11 00:48",
  "rate_per_kg_inr": 26,
  "weight_kg": 15,
  "total_charge_inr": 390,
  "surcharges": []
}
---

Query 14:
{
  "intent": "rate",
  "mode": "air",
  "origin_city": "Pune",
  "destination_city": "Ahmedabad",
  "distance_km": 800,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "24h air",
  "weather_delay_days": 1,
  "final_eta": "2025-09-11 00:48",
  "rate_per_kg_inr": 26,
  "weight_kg": 2,
  "total_charge_inr": 52,
  "surcharges": []
}
---

Query 15:
{
  "intent": "eta",
  "mode": "road",
  "origin_city": "Jaipur",
  "destination_city": "Delhi",
  "distance_km": 800,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "2d road",
  "weather_delay_days": 0,
  "final_eta": "2025-09-11 00:48",
  "rate_per_kg_inr": 26,
  "weight_kg": 0,
  "total_charge_inr": 0,
  "surcharges": []
}
---

Query 16:
{
  "intent": "eta",
  "mode": "air",
  "origin_city": "Chandigarh",
  "destination_city": "Mumbai",
  "distance_km": 800,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "24h air",
  "weather_delay_days": 1,
  "final_eta": "2025-09-11 00:48",
  "rate_per_kg_inr": 26,
  "weight_kg": 0,
  "total_charge_inr": 0,
  "surcharges": []
}
---

Query 17:
{
  "intent": "both",
  "mode": "road",
  "origin_city": "Delhi",
  "destination_city": "Kochi",
  "distance_km": 800,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "2d road",
  "weather_delay_days": 2,
  "final_eta": "2025-09-13 00:48",
  "rate_per_kg_inr": 26,
  "weight_kg": 8,
  "total_charge_inr": 408,
  "surcharges": [
    "ODA"
  ]
}
---

Query 18:
{
  "intent": "both",
  "mode": "road",
  "origin_city": "Mumbai",
  "destination_city": "Guwahati",
  "distance_km": 800,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "2d road",
  "weather_delay_days": 2,
  "final_eta": "2025-09-13 00:48",
  "rate_per_kg_inr": 26,
  "weight_kg": 6,
  "total_charge_inr": 356,
  "surcharges": [
    "ODA"
  ]
}
---

Query 19:
{
  "intent": "both",
  "mode": "road",
  "origin_city": "Srinagar",
  "destination_city": "Chennai",
  "distance_km": 800,
  "pickup_time": "2025-09-09 00:48",
  "base_days_or_hours": "2d road",
  "weather_delay_days": 1,
  "final_eta": "2025-09-12 00:48",
  "rate_per_kg_inr": 26,
  "weight_kg": 4,
  "total_charge_inr": 104,
  "surcharges": []
}
---

Query 20:
{
  "intent": "both",
  "mode": "air",
  "origin_city": "Ludhiana",
  "destination_city": "Kochi",
  "distance_km": 800,
  "pickup_time": "2024-01-15 09:00",
  "base_days_or_hours": "48h air",
  "weather_delay_days": 2,
  "final_eta": "2024-01-19 09:00",
  "rate_per_kg_inr": 26,
  "weight_kg": 9,
  "total_charge_inr": 434,
  "surcharges": [
    "ODA"
  ]
}

## Caching

The system maintains a local `cache.json` file with:
- **Map distances**: Cached driving distances between city pairs
- **Weather data**: Current weather conditions (1-hour TTL)
- **Fallback data**: Pre-populated for demo when APIs are unavailable

Cache is automatically used when API keys are missing or APIs fail, ensuring the system works offline for testing.

## Architecture

```
src/
├── index.ts              # CLI interface
├── courierService.ts     # Main business logic
├── types.ts              # TypeScript interfaces
├── config.ts             # Configuration management
├── data.ts               # City database & mappings
├── cache.ts              # Local caching system
└── services/
    ├── mapsService.ts    # Maps API integration
    └── weatherService.ts # Weather API integration
```

## Testing

Run the comprehensive test suite:
```bash
npm run dev -- --test
```

This generates 20 JSON outputs covering:
- Known lanes vs fallback rates
- Road vs air modes  
- Weather delay scenarios
- ODA surcharges
- Different pickup times
- Rate-only and ETA-only queries

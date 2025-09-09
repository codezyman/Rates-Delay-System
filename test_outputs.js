const { CourierService } = require('./dist/courierService');

async function generateTestOutputs() {
  const courierService = new CourierService();
  courierService.initializeFallbackData();

  const testQueries = [
    // Known lanes
    { intent: 'both', mode: 'road', origin: 'Delhi', destination: 'Mumbai', weight: 10 },
    { intent: 'both', mode: 'road', origin: 'Mumbai', destination: 'Ludhiana', weight: 5 },
    { intent: 'both', mode: 'road', origin: 'Chennai', destination: 'Bengaluru', weight: 8 },
    
    // Air mode
    { intent: 'both', mode: 'air', origin: 'Delhi', destination: 'Chennai', weight: 3 },
    { intent: 'both', mode: 'air', origin: 'Mumbai', destination: 'Kolkata', weight: 7 },
    
    // Weather conditions
    { intent: 'both', mode: 'road', origin: 'Mumbai', destination: 'Pune', weight: 4, userMentionedWeather: { rain: true } },
    { intent: 'both', mode: 'road', origin: 'Guwahati', destination: 'Delhi', weight: 6, userMentionedWeather: { heavyRain: true } },
    { intent: 'both', mode: 'road', origin: 'Kochi', destination: 'Bengaluru', weight: 2, userMentionedWeather: { heavyRain: true } },
    
    // ODA surcharge (non-metro destinations)
    { intent: 'both', mode: 'road', origin: 'Delhi', destination: 'Shimla', weight: 5 },
    { intent: 'both', mode: 'road', origin: 'Mumbai', destination: 'Udaipur', weight: 3 },
    
    // Different pickup times
    { intent: 'both', mode: 'road', origin: 'Hyderabad', destination: 'Mumbai', weight: 12, pickupTime: '2024-01-15 17:30' },
    { intent: 'both', mode: 'air', origin: 'Delhi', destination: 'Bengaluru', weight: 4, pickupTime: '2024-01-15 15:00' },
    
    // Rate only queries
    { intent: 'rate', mode: 'road', origin: 'Kolkata', destination: 'Chennai', weight: 15 },
    { intent: 'rate', mode: 'air', origin: 'Pune', destination: 'Ahmedabad', weight: 2 },
    
    // ETA only queries
    { intent: 'eta', mode: 'road', origin: 'Jaipur', destination: 'Delhi', weight: 0 },
    { intent: 'eta', mode: 'air', origin: 'Chandigarh', destination: 'Mumbai', weight: 0 },
    
    // Long distance fallback rates
    { intent: 'both', mode: 'road', origin: 'Delhi', destination: 'Kochi', weight: 8 },
    { intent: 'both', mode: 'road', origin: 'Mumbai', destination: 'Guwahati', weight: 6 },
    
    // Mixed scenarios
    { intent: 'both', mode: 'road', origin: 'Srinagar', destination: 'Chennai', weight: 4, userMentionedWeather: { rain: true } },
    { intent: 'both', mode: 'air', origin: 'Ludhiana', destination: 'Kochi', weight: 9, pickupTime: '2024-01-15 14:30' }
  ];

  console.log('=== 20 JSON OUTPUTS FOR ASSIGNMENT ===\n');

  for (let i = 0; i < testQueries.length; i++) {
    try {
      console.log(`Query ${i + 1}:`);
      const result = await courierService.processQuery(testQueries[i]);
      console.log(JSON.stringify(result, null, 2));
      console.log('---\n');
    } catch (error) {
      console.error(`Error in query ${i + 1}:`, error.message);
      console.log('---\n');
    }
  }
}

generateTestOutputs().catch(console.error);

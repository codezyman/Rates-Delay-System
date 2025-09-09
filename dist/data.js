"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityDatabase = exports.weatherDelayRegions = exports.stateMapping = exports.metroCities = void 0;
exports.getCityInfo = getCityInfo;
exports.isMetroCity = isMetroCity;
// Metro cities in India
exports.metroCities = new Set([
    'Delhi', 'Mumbai', 'Bengaluru', 'Chennai', 'Kolkata', 'Hyderabad',
    'Pune', 'Ahmedabad', 'Surat', 'Jaipur', 'Lucknow', 'Kanpur',
    'Nagpur', 'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Pimpri-Chinchwad',
    'Patna', 'Vadodara', 'Ghaziabad', 'Ludhiana', 'Agra', 'Nashik',
    'Faridabad', 'Meerut', 'Rajkot', 'Kalyan-Dombivali', 'Vasai-Virar',
    'Varanasi', 'Srinagar', 'Aurangabad', 'Dhanbad', 'Amritsar',
    'Navi Mumbai', 'Allahabad', 'Ranchi', 'Howrah', 'Coimbatore',
    'Jabalpur', 'Gwalior', 'Vijayawada', 'Jodhpur', 'Madurai',
    'Raipur', 'Kota', 'Guwahati', 'Chandigarh', 'Solapur'
]);
// State mappings for weather delay logic
exports.stateMapping = {
    'Delhi': 'Delhi',
    'Mumbai': 'Maharashtra',
    'Bengaluru': 'Karnataka',
    'Chennai': 'Tamil Nadu',
    'Kolkata': 'West Bengal',
    'Hyderabad': 'Telangana',
    'Pune': 'Maharashtra',
    'Ahmedabad': 'Gujarat',
    'Surat': 'Gujarat',
    'Jaipur': 'Rajasthan',
    'Lucknow': 'Uttar Pradesh',
    'Kanpur': 'Uttar Pradesh',
    'Nagpur': 'Maharashtra',
    'Indore': 'Madhya Pradesh',
    'Ludhiana': 'Punjab',
    'Amritsar': 'Punjab',
    'Srinagar': 'Jammu and Kashmir',
    'Guwahati': 'Assam',
    'Kochi': 'Kerala',
    'Thiruvananthapuram': 'Kerala',
    'Kozhikode': 'Kerala'
};
// Weather delay regions
exports.weatherDelayRegions = {
    rainAffected: ['Punjab', 'Jammu and Kashmir', 'Maharashtra', 'Gujarat'],
    heavyRainAffected: ['Assam', 'Kerala']
};
// City data extracted from the 500-order dataset
// This would normally be populated from the Excel file analysis
exports.cityDatabase = [
    { name: 'Delhi', isMetro: true, state: 'Delhi' },
    { name: 'Mumbai', isMetro: true, state: 'Maharashtra' },
    { name: 'Bengaluru', isMetro: true, state: 'Karnataka' },
    { name: 'Chennai', isMetro: true, state: 'Tamil Nadu' },
    { name: 'Kolkata', isMetro: true, state: 'West Bengal' },
    { name: 'Hyderabad', isMetro: true, state: 'Telangana' },
    { name: 'Pune', isMetro: true, state: 'Maharashtra' },
    { name: 'Ahmedabad', isMetro: true, state: 'Gujarat' },
    { name: 'Ludhiana', isMetro: true, state: 'Punjab' },
    { name: 'Srinagar', isMetro: false, state: 'Jammu and Kashmir' },
    { name: 'Guwahati', isMetro: false, state: 'Assam' },
    { name: 'Kochi', isMetro: false, state: 'Kerala' },
    { name: 'Thiruvananthapuram', isMetro: false, state: 'Kerala' },
    { name: 'Shimla', isMetro: false, state: 'Himachal Pradesh' },
    { name: 'Dehradun', isMetro: false, state: 'Uttarakhand' },
    { name: 'Bhopal', isMetro: true, state: 'Madhya Pradesh' },
    { name: 'Indore', isMetro: true, state: 'Madhya Pradesh' },
    { name: 'Jaipur', isMetro: true, state: 'Rajasthan' },
    { name: 'Udaipur', isMetro: false, state: 'Rajasthan' },
    { name: 'Chandigarh', isMetro: true, state: 'Chandigarh' }
];
function getCityInfo(cityName) {
    const normalizedName = cityName.trim().toLowerCase();
    return exports.cityDatabase.find(city => city.name.toLowerCase() === normalizedName ||
        city.name.toLowerCase().includes(normalizedName) ||
        normalizedName.includes(city.name.toLowerCase())) || null;
}
function isMetroCity(cityName) {
    const cityInfo = getCityInfo(cityName);
    return cityInfo?.isMetro || exports.metroCities.has(cityName);
}

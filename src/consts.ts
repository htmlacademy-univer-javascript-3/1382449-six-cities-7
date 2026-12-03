export const cities = [
  { name: 'Paris', latitude: 48.8566, longitude: 2.3522 },
  { name: 'Cologne', latitude: 50.9375, longitude: 6.9603 },
  { name: 'Brussels', latitude: 50.8503, longitude: 4.3517 },
  { name: 'Amsterdam', latitude: 52.370216, longitude: 4.895168 },
  { name: 'Hamburg', latitude: 53.5511, longitude: 9.9937 },
  { name: 'Dusseldorf', latitude: 51.2277, longitude: 6.7735 },
] as const;

export type CityName = typeof cities[number]['name'];

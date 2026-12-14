import type { Weather, WeatherResult } from './weatherApi';

export type SavedLocation = Omit<WeatherResult, 'weather'> & { weather?: Weather; status: 'idle' };

function isWeather(value: unknown): value is Weather {
  if (typeof value !== 'object' || value === null) return false;
  const { tempC, code, fetchedAt } = value as Record<string, unknown>;
  return (
    typeof tempC === 'number' &&
    Number.isFinite(tempC) &&
    typeof code === 'number' &&
    Number.isInteger(code) &&
    typeof fetchedAt === 'number' &&
    Number.isFinite(fetchedAt) &&
    fetchedAt > 0
  );
}

export function isSavedLocations(value: unknown): value is SavedLocation[] {
  return (
    Array.isArray(value) &&
    value.every((item: unknown) => {
      if (typeof item !== 'object' || item === null) return false;
      const { id, name, latitude, longitude, units, status, weather } = item as Record<
        string,
        unknown
      >;
      return (
        typeof id === 'string' &&
        id.length > 0 &&
        typeof name === 'string' &&
        name.trim().length > 0 &&
        typeof latitude === 'number' &&
        Math.abs(latitude) <= 90 &&
        typeof longitude === 'number' &&
        Math.abs(longitude) <= 180 &&
        (units === 'metric' || units === 'imperial') &&
        status === 'idle' &&
        (weather === undefined || isWeather(weather))
      );
    })
  );
}

export function addLocation(locations: readonly SavedLocation[], result: WeatherResult) {
  if (locations.some((location) => location.id === result.id)) return locations;
  const saved: SavedLocation = { ...result, status: 'idle' };
  return [...locations, saved];
}

export function removeLocation(locations: readonly SavedLocation[], id: string) {
  return locations.filter((location) => location.id !== id);
}

export function updateLocationWeather(
  locations: readonly SavedLocation[],
  id: string,
  weather: Weather,
) {
  return locations.map((location) => (location.id === id ? { ...location, weather } : location));
}

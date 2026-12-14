import {
  addLocation,
  removeLocation,
  updateLocationWeather,
  type SavedLocation,
} from './savedLocations';
import type { WeatherResult } from './weatherApi';

const berlin: WeatherResult = {
  id: '2950159',
  name: 'Берлин',
  latitude: 52.52,
  longitude: 13.41,
  units: 'imperial',
  weather: { tempC: 5, code: 0, fetchedAt: 1 },
};
const paris: SavedLocation = {
  id: '2988507',
  name: 'Париж',
  latitude: 48.85,
  longitude: 2.35,
  units: 'metric',
  status: 'idle',
};

it('добавляет город с его единицами и не создаёт дубль по ID', () => {
  const original = [paris];
  const saved = addLocation(original, berlin);

  expect(saved).toEqual([paris, { ...berlin, status: 'idle' }]);
  expect(addLocation(saved, { ...berlin, units: 'metric' })).toBe(saved);
  expect(original).toEqual([paris]);
});

it('удаляет только город с указанным ID', () => {
  const saved = addLocation([paris], berlin);

  expect(removeLocation(saved, berlin.id)).toEqual([paris]);
  expect(saved).toHaveLength(2);
});

it('обновляет прогноз только выбранного города, не меняя исходный список', () => {
  const saved = addLocation([paris], berlin);
  const weather = { tempC: 10, code: 1, fetchedAt: 2 };
  const updated = updateLocationWeather(saved, berlin.id, weather);

  expect(updated).toEqual([paris, { ...berlin, status: 'idle', weather }]);
  expect(updated[0]).toBe(paris);
  expect(saved[1].weather).toEqual(berlin.weather);
});

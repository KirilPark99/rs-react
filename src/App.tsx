import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useLocalStorage } from './useLocalStorage';
import {
  fetchForecast,
  fetchWeather,
  formatTemperature,
  weatherErrorMessage,
  type Units,
  type Weather,
  type WeatherResult,
} from './weatherApi';

type Search = { city: string; units: Units };
type SavedLocation = Omit<WeatherResult, 'weather'> & { weather?: Weather; status: 'idle' };
type RefreshState =
  | { status: 'idle' | 'loading' | 'success' }
  | { status: 'error'; message: string };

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

function isSavedLocations(value: unknown): value is SavedLocation[] {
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

function SavedCity({
  location,
  onWeather,
  onRemove,
}: {
  location: SavedLocation;
  onWeather: (id: string, weather: Weather) => void;
  onRemove: (id: string) => void;
}) {
  const [state, setState] = useState<RefreshState>({ status: 'idle' });
  const { id, latitude, longitude, units, name, weather } = location;
  const loading = state.status === 'loading';

  useEffect(() => {
    if (!loading) return;
    const controller = new AbortController();

    void fetchForecast({ latitude, longitude }, units, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        onWeather(id, data);
        setState({ status: 'success' });
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setState({ status: 'error', message: weatherErrorMessage(reason) });
        }
      });

    return () => controller.abort();
  }, [loading, id, latitude, longitude, units, onWeather]);

  return (
    <li>
      <span>
        {name} — {units === 'metric' ? '°C' : '°F'}
      </span>
      {weather && <p>{formatTemperature(weather.tempC, units)}</p>}
      {loading && <output>Обновляем…</output>}
      {state.status === 'error' && <p role="alert">{state.message}</p>}
      <button type="button" disabled={loading} onClick={() => setState({ status: 'loading' })}>
        Обновить {name}
      </button>
      <button type="button" onClick={() => onRemove(id)}>
        Удалить {name}
      </button>
    </li>
  );
}

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [search, setSearch] = useState<Search | null>(null);
  const [result, setResult] = useState<WeatherResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [savedLocations, setSavedLocations, storageError] = useLocalStorage<SavedLocation[]>(
    'rs-weather:saved-locations',
    [],
    isSavedLocations,
  );
  const isSaved = result !== null && savedLocations.some((location) => location.id === result.id);

  function saveLocation() {
    if (!result) return;
    const { id, name, latitude, longitude, units: savedUnits, weather } = result;

    setSavedLocations((locations) => {
      if (locations.some((location) => location.id === id)) return locations;
      return [
        ...locations,
        { id, name, latitude, longitude, units: savedUnits, weather, status: 'idle' },
      ];
    });
  }

  const updateWeather = useCallback(
    (id: string, weather: Weather) => {
      setSavedLocations((locations) =>
        locations.map((location) => (location.id === id ? { ...location, weather } : location)),
      );
    },
    [setSavedLocations],
  );

  function removeLocation(id: string) {
    setSavedLocations((locations) => locations.filter((location) => location.id !== id));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = city.trim();
    if (!name) return;
    setResult(null);
    setError(null);
    setSearch({ city: name, units });
  }

  useEffect(() => {
    if (!search) return;

    const controller = new AbortController();

    void fetchWeather(search.city, search.units, controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setResult(value);
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;

        setError(weatherErrorMessage(reason));
      });

    return () => controller.abort();
  }, [search]);

  return (
    <main>
      <h1>Погода</h1>

      <form onSubmit={handleSubmit}>
        <label>
          Город
          <input value={city} onChange={(event) => setCity(event.target.value)} required />
        </label>

        <label>
          Единицы
          <select
            value={units}
            onChange={(event) =>
              setUnits(event.target.value === 'imperial' ? 'imperial' : 'metric')
            }
          >
            <option value="metric">°C</option>
            <option value="imperial">°F</option>
          </select>
        </label>

        <button type="submit">Найти</button>
      </form>

      <section aria-label="Результат поиска">
        {!search && <output>Введите название города.</output>}
        {search && !result && !error && <output>Загрузка…</output>}
        {error && <p role="alert">{error}</p>}
        {result && (
          <>
            <output>
              {result.name}: {formatTemperature(result.weather.tempC, result.units)}
            </output>
            <button type="button" onClick={saveLocation} disabled={isSaved}>
              {isSaved ? 'Сохранено' : 'Сохранить'}
            </button>
          </>
        )}
      </section>
      <section aria-labelledby="saved-title">
        <h2 id="saved-title">Сохранённые города</h2>
        {storageError && (
          <p role="alert">
            Не удалось записать список. Изменения могут пропасть после перезагрузки.
          </p>
        )}
        {savedLocations.length === 0 ? (
          <p>Пока нет сохранённых городов.</p>
        ) : (
          <ul>
            {savedLocations.map((location) => (
              <SavedCity
                key={location.id}
                location={location}
                onWeather={updateWeather}
                onRemove={removeLocation}
              />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import { fetchWeather, type Units, type WeatherResult } from './weatherApi';

type Search = { city: string; units: Units };
type SavedLocation = Omit<WeatherResult, 'temperature'> & { status: 'idle' };

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [search, setSearch] = useState<Search | null>(null);
  const [result, setResult] = useState<WeatherResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [savedLocations, setSavedLocations] = useState<SavedLocation[]>([]);
  const isSaved = result !== null && savedLocations.some((location) => location.id === result.id);

  function saveLocation() {
    if (!result) return;
    const { id, name, latitude, longitude, units } = result;

    setSavedLocations((locations) => {
      if (locations.some((location) => location.id === id)) return locations;
      return [...locations, { id, name, latitude, longitude, units, status: 'idle' }];
    });
  }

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

        if (reason instanceof TypeError || reason instanceof SyntaxError) {
          setError('Не удалось получить данные о погоде. Попробуйте ещё раз.');
        } else {
          setError(reason instanceof Error ? reason.message : 'Не удалось загрузить погоду.');
        }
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
              {result.name}: {result.temperature} {result.units === 'metric' ? '°C' : '°F'}
            </output>
            <button type="button" onClick={saveLocation} disabled={isSaved}>
              {isSaved ? 'Сохранено' : 'Сохранить'}
            </button>
          </>
        )}
      </section>
      <section aria-labelledby="saved-title">
        <h2 id="saved-title">Сохранённые города</h2>
        {savedLocations.length === 0 ? (
          <p>Пока нет сохранённых городов.</p>
        ) : (
          <ul>
            {savedLocations.map((location) => (
              <li key={location.id}>
                {location.name} — {location.units === 'metric' ? '°C' : '°F'}{' '}
                <button type="button" onClick={() => removeLocation(location.id)}>
                  Удалить {location.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

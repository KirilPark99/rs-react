import { useEffect, useState, type FormEvent } from 'react';
import { fetchTemperature } from './weatherApi';

type Units = 'metric' | 'imperial';
type Search = { city: string; units: Units };

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [search, setSearch] = useState<Search | null>(null);
  const [temperature, setTemperature] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = city.trim();
    if (!name) return;
    setTemperature(null);
    setError(null);
    setSearch({ city: name, units });
  }

  useEffect(() => {
    if (!search) return;

    const controller = new AbortController();

    void fetchTemperature(search.city, search.units, controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setTemperature(value);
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
        {search && temperature === null && !error && <output>Загрузка…</output>}
        {error && <p role="alert">{error}</p>}
        {search && temperature !== null && (
          <output>
            {search.city}: {temperature} {search.units === 'metric' ? '°C' : '°F'}
          </output>
        )}
      </section>
    </main>
  );
}

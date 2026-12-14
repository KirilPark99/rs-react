import { useState, type FormEvent } from 'react';

type Units = 'metric' | 'imperial';
type Search = { city: string; units: Units };

export function App() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [search, setSearch] = useState<Search | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = city.trim();
    if (!name) return;

    setSearch({ city: name, units });
  }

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
        <output>
          {search
            ? `${search.city}, ${search.units === 'metric' ? '°C' : '°F'}`
            : 'Введите название города.'}
        </output>
      </section>
    </main>
  );
}

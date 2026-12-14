export type Units = 'metric' | 'imperial';

type Coordinates = { latitude: number; longitude: number };
export type Weather = { tempC: number; code: number; fetchedAt: number };

export type WeatherResult = Coordinates & {
  id: string;
  name: string;
  units: Units;
  weather: Weather;
};

export async function fetchWeather(
  city: string,
  units: Units,
  signal: AbortSignal,
): Promise<WeatherResult> {
  const locationParams = new URLSearchParams({
    name: city,
    count: '1',
    language: 'ru',
  });
  const locationResponse = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?${locationParams}`,
    { signal },
  );
  if (!locationResponse.ok) {
    throw new Error('Не удалось найти город. Попробуйте ещё раз.');
  }
  const location = (await locationResponse.json()) as {
    results?: { id?: unknown; name?: unknown; latitude?: unknown; longitude?: unknown }[];
  } | null;
  const match = location?.results?.[0];
  if (
    typeof match?.id !== 'number' ||
    !Number.isInteger(match.id) ||
    typeof match.name !== 'string' ||
    !match.name.trim() ||
    typeof match.latitude !== 'number' ||
    !Number.isFinite(match.latitude) ||
    typeof match.longitude !== 'number' ||
    !Number.isFinite(match.longitude)
  ) {
    throw new Error('Город не найден. Проверьте название.');
  }
  const { latitude, longitude } = match;
  const weather = await fetchForecast({ latitude, longitude }, units, signal);
  return { id: String(match.id), name: match.name, latitude, longitude, units, weather };
}

export async function fetchForecast(
  { latitude, longitude }: Coordinates,
  units: Units,
  signal: AbortSignal,
): Promise<Weather> {
  signal.throwIfAborted();
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'imperial' ? 'fahrenheit' : 'celsius',
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal });
  if (!response.ok) throw new Error('Не удалось загрузить погоду.');

  const data = (await response.json()) as {
    current?: { temperature_2m?: unknown; weather_code?: unknown };
  } | null;
  const temperature = data?.current?.temperature_2m;
  const code = data?.current?.weather_code;
  if (
    typeof temperature !== 'number' ||
    !Number.isFinite(temperature) ||
    typeof code !== 'number' ||
    !Number.isInteger(code)
  ) {
    throw new Error('Сервис вернул неполные данные о погоде.');
  }

  const tempC = units === 'imperial' ? ((temperature - 32) * 5) / 9 : temperature;
  return { tempC, code, fetchedAt: Date.now() };
}

export function formatTemperature(tempC: number, units: Units): string {
  const temperature = units === 'imperial' ? (tempC * 9) / 5 + 32 : tempC;
  return `${Number(temperature.toFixed(1))} ${units === 'metric' ? '°C' : '°F'}`;
}

export function weatherErrorMessage(reason: unknown): string {
  if (reason instanceof TypeError || reason instanceof SyntaxError) {
    return 'Не удалось получить данные о погоде. Попробуйте ещё раз.';
  }
  return reason instanceof Error ? reason.message : 'Не удалось загрузить погоду.';
}

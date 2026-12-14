export type Units = 'metric' | 'imperial';

export type WeatherResult = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  temperature: number;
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
  const weatherParams = new URLSearchParams({
    latitude: String(match.latitude),
    longitude: String(match.longitude),
    current: 'temperature_2m',
    temperature_unit: units === 'imperial' ? 'fahrenheit' : 'celsius',
  });
  signal.throwIfAborted();
  const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?${weatherParams}`, {
    signal,
  });
  if (!weatherResponse.ok) {
    throw new Error('Не удалось загрузить погоду.');
  }
  const data = (await weatherResponse.json()) as {
    current?: { temperature_2m?: unknown };
  } | null;
  const temperature = data?.current?.temperature_2m;
  if (typeof temperature !== 'number' || !Number.isFinite(temperature)) {
    throw new Error('Сервис не вернул температуру.');
  }
  return {
    id: String(match.id),
    name: match.name,
    latitude: match.latitude,
    longitude: match.longitude,
    units,
    temperature,
  };
}

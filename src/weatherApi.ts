export async function fetchTemperature(
  city: string,
  units: 'metric' | 'imperial',
  signal: AbortSignal,
): Promise<number> {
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
    results?: { latitude?: unknown; longitude?: unknown }[];
  } | null;
  const match = location?.results?.[0];
  if (typeof match?.latitude !== 'number' || typeof match.longitude !== 'number') {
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
  return temperature;
}

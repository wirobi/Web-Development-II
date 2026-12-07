import { WEATHER_PLACE } from '../config';
import { t } from '../i18n';

export interface WeatherData {
  temperature: number;
  windSpeed: number;
  code: number;
}

export interface ExchangeData {
  rate: number;
  updatedAt: string;
}

// Los widgets externos muestran un mensaje amable si la API falla; el detalle técnico no se expone al usuario.
export async function fetchWeather(signal?: AbortSignal): Promise<WeatherData> {
  const { latitude, longitude } = WEATHER_PLACE;
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    '&current=temperature_2m,wind_speed_10m,weather_code';
  try {
    const response = await fetch(url, signal ? { signal } : {});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = (await response.json()) as {
      current: { temperature_2m: number; wind_speed_10m: number; weather_code: number };
    };
    return { temperature: data.current.temperature_2m, windSpeed: data.current.wind_speed_10m, code: data.current.weather_code };
  } catch (error) {
    // Si la causa es una cancelación (desmontaje del componente) no se reporta como error.
    if (signal?.aborted) throw error;
    throw new Error(t('err.weather'));
  }
}

export async function fetchExchange(signal?: AbortSignal): Promise<ExchangeData> {
  try {
    const response = await fetch('https://open.er-api.com/v6/latest/USD', signal ? { signal } : {});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = (await response.json()) as { result: string; rates: Record<string, number>; time_last_update_utc: string };
    const rate = data.rates['CRC'];
    if (data.result !== 'success' || rate === undefined) throw new Error('Respuesta inválida');
    return { rate, updatedAt: data.time_last_update_utc };
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(t('err.exchange'));
  }
}

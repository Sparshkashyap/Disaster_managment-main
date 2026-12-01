import type { WeatherReading, HazardWarning } from '@/types';
import { apiClient } from '../api/client';

export const realWeatherService = {
  async current(): Promise<WeatherReading[]> { const { data } = await apiClient.get('/weather/current'); return data.data; },
  async hazards(): Promise<HazardWarning[]> { const { data } = await apiClient.get('/weather/hazards'); return data.data; },
  async history(): Promise<{day:string;rainfall:number;temperature:number}[]> { const { data } = await apiClient.get('/weather/history'); return data.data; },
};

import type { WeatherReading, HazardWarning } from '@/types';
import { mockWeather, mockHazardWarnings, mockWeatherHistory } from '@/data/weather';
import { sleep } from '@/utils';

const delay = () => sleep(300 + Math.random() * 400);

export const mockWeatherService = {
  async current(): Promise<WeatherReading[]> {
    await delay();
    return mockWeather;
  },

  async hazards(): Promise<HazardWarning[]> {
    await delay();
    return mockHazardWarnings;
  },

  async history() {
    await delay();
    return mockWeatherHistory;
  },
};

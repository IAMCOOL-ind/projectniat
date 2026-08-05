import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "../lib/apiClient.js";

export interface WeatherDay {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitation: number;
  weatherCode: number;
}

export interface WeatherData {
  cached: boolean;
  forecast_date: string;
  forecast: WeatherDay[];
  ai_guidance: {
    guidance_note: string;
    irrigation_recommendation: string;
    spray_window_warning: string | null;
  };
}

export function useWeather(farmProfileId?: string) {
  return useQuery<WeatherData>({
    queryKey: ["weather", farmProfileId],
    queryFn: async () => {
      if (!farmProfileId) throw new Error("No farm profile specified");
      const res = await apiRequest(`/weather/${farmProfileId}`);
      if (!res.success) throw new Error(res.error || "Failed to fetch weather forecast");
      return res.data;
    },
    enabled: Boolean(farmProfileId),
  });
}

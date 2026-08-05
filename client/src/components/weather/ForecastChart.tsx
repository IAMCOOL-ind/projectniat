import React from "react";
import { WeatherDay } from "../../hooks/useWeather.js";
import { Card } from "../ui/Card.js";
import { Thermometer, Droplets, Sun, CloudRain } from "lucide-react";

interface ForecastChartProps {
  forecast: WeatherDay[];
}

export const ForecastChart: React.FC<ForecastChartProps> = ({ forecast }) => {
  if (!forecast || forecast.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
      {forecast.map((day, idx) => {
        const isRainy = day.precipitation > 0;
        const dayName = new Date(day.date).toLocaleDateString("en-US", { weekday: "short" });

        return (
          <Card
            key={day.date}
            className={`p-4 flex flex-col items-center justify-between text-center ${
              idx === 0 ? "border-agri-500/50 bg-agri-950/30" : "border-slate-800"
            }`}
          >
            <div>
              <span className="text-xs font-bold text-slate-300 block uppercase">{dayName}</span>
              <span className="text-[10px] text-slate-500">{day.date}</span>
            </div>

            <div className="my-3 p-3 bg-slate-900 rounded-full border border-slate-800">
              {isRainy ? (
                <CloudRain className="w-8 h-8 text-blue-400" />
              ) : (
                <Sun className="w-8 h-8 text-amber-400" />
              )}
            </div>

            <div className="w-full space-y-1 text-xs">
              <div className="flex items-center justify-between text-slate-200">
                <span className="text-[10px] text-slate-400">Max:</span>
                <span className="font-bold text-amber-400">{day.tempMax}°C</span>
              </div>
              <div className="flex items-center justify-between text-slate-200">
                <span className="text-[10px] text-slate-400">Min:</span>
                <span className="font-semibold text-blue-300">{day.tempMin}°C</span>
              </div>
              <div className="flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800/80">
                <span className="text-[10px]">Rain:</span>
                <span className="font-medium text-slate-200">{day.precipitation}mm</span>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

import React from "react";
import { useWeather } from "../../hooks/useWeather.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Card } from "../ui/Card.js";
import { Spinner } from "../ui/Spinner.js";
import { CloudSun, Droplets, Thermometer, AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";

interface WeatherSnapshotCardProps {
  farmProfileId?: string;
}

export const WeatherSnapshotCard: React.FC<WeatherSnapshotCardProps> = ({ farmProfileId }) => {
  const { data: weather, isLoading } = useWeather(farmProfileId);
  const { t } = useLanguage();

  if (isLoading) {
    return (
      <Card className="h-full flex items-center justify-center min-h-[220px]">
        <Spinner size="sm" />
      </Card>
    );
  }

  const today = weather?.forecast?.[0];
  const guidance = weather?.ai_guidance;

  return (
    <Card className="h-full flex flex-col justify-between relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <CloudSun className="w-32 h-32 text-agri-400" />
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <CloudSun className="w-5 h-5 text-agri-400" />
            <h3 className="font-semibold text-sm text-slate-200">{t("dashboard.weather_snapshot")}</h3>
          </div>
          <Link
            to="/weather"
            className="text-xs font-semibold text-agri-400 hover:underline"
          >
            {t("dashboard.view_all")} →
          </Link>
        </div>

        {today ? (
          <div className="grid grid-cols-2 gap-3 my-3">
            <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 flex items-center space-x-3">
              <Thermometer className="w-6 h-6 text-amber-400" />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">{t("weather.temp_max")}</p>
                <p className="text-lg font-bold text-slate-100">{today.tempMax}°C</p>
              </div>
            </div>

            <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 flex items-center space-x-3">
              <Droplets className="w-6 h-6 text-blue-400" />
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">{t("weather.rain")}</p>
                <p className="text-lg font-bold text-slate-100">{today.precipitation} mm</p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400 my-2">Weather forecast data available on weather page.</p>
        )}

        {guidance?.spray_window_warning && (
          <div className="mt-2 p-2.5 bg-amber-950/70 border border-amber-500/40 rounded-lg flex items-start space-x-2 text-xs text-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-tight">{guidance.spray_window_warning}</p>
          </div>
        )}

        {guidance?.guidance_note && !guidance?.spray_window_warning && (
          <p className="text-xs text-slate-300 line-clamp-2 mt-2 leading-relaxed bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
            "{guidance.guidance_note}"
          </p>
        )}
      </div>

      <div className="mt-4 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
        <span>Location-synced (Open-Meteo)</span>
        <span className="text-agri-400 font-medium">Daily Cached</span>
      </div>
    </Card>
  );
};

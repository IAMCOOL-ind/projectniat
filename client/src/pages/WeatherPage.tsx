import React, { useState } from "react";
import { useFarmProfiles } from "../hooks/useFarmProfiles.js";
import { useWeather } from "../hooks/useWeather.js";
import { useLanguage } from "../i18n/LanguageContext.js";
import { ForecastChart } from "../components/weather/ForecastChart.js";
import { GuidanceNoteCard } from "../components/weather/GuidanceNoteCard.js";
import { Select } from "../components/ui/Select.js";
import { Spinner } from "../components/ui/Spinner.js";
import { CloudSun, MapPin } from "lucide-react";

export const WeatherPage: React.FC = () => {
  const { farms } = useFarmProfiles();
  const { t } = useLanguage();

  const [selectedFarmId, setSelectedFarmId] = useState<string>(farms[0]?.id || "");
  const activeFarmId = selectedFarmId || farms[0]?.id;

  const { data: weather, isLoading } = useWeather(activeFarmId);

  React.useEffect(() => {
    if (farms.length > 0 && !selectedFarmId) {
      setSelectedFarmId(farms[0].id);
    }
  }, [farms, selectedFarmId]);

  const currentFarm = farms.find((f) => f.id === activeFarmId) || farms[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-agri-400 font-bold text-sm mb-1">
            <CloudSun className="w-5 h-5" />
            <span>{t("weather.title")}</span>
          </div>
          <h1 className="text-xl font-extrabold text-slate-100">{t("weather.subtitle")}</h1>
          {currentFarm && (
            <p className="text-xs text-slate-400 flex items-center mt-1">
              <MapPin className="w-3.5 h-3.5 mr-1 text-slate-500" />
              {currentFarm.farm_name} ({currentFarm.address_text})
            </p>
          )}
        </div>

        {farms.length > 1 && (
          <div className="w-64">
            <Select
              label="Select Plot"
              value={activeFarmId || ""}
              onChange={(e) => setSelectedFarmId(e.target.value)}
              options={farms.map((f) => ({
                label: f.farm_name,
                value: f.id,
              }))}
            />
          </div>
        )}
      </div>

      {isLoading ? (
        <Spinner size="lg" />
      ) : (
        <div className="space-y-6">
          {weather?.forecast && <ForecastChart forecast={weather.forecast} />}
          {weather?.ai_guidance && <GuidanceNoteCard guidance={weather.ai_guidance} />}
        </div>
      )}
    </div>
  );
};

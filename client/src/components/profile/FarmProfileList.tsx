import React, { useState } from "react";
import { useFarmProfiles, FarmProfile } from "../../hooks/useFarmProfiles.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Card } from "../ui/Card.js";
import { Button } from "../ui/Button.js";
import { FarmProfileForm } from "./FarmProfileForm.js";
import { MapPin, Sprout, Layers, Droplets, Plus, Trash2 } from "lucide-react";

export const FarmProfileList: React.FC = () => {
  const { farms, deleteFarm, isLoading } = useFarmProfiles();
  const { t } = useLanguage();
  const [showAddForm, setShowAddForm] = useState(false);

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100">{t("profile.title")}</h2>
          <p className="text-xs text-slate-400">{t("profile.subtitle")}</p>
        </div>
        <Button onClick={() => setShowAddForm(!showAddForm)}>
          <Plus className="w-4 h-4 mr-1.5" />
          {t("profile.add_farm")}
        </Button>
      </div>

      {showAddForm && (
        <div className="mb-4">
          <FarmProfileForm onClose={() => setShowAddForm(false)} />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {farms.map((farm) => (
          <Card key={farm.id} className="space-y-3 relative group">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-100">{farm.farm_name}</h3>
                <p className="text-xs text-slate-400 flex items-center mt-0.5">
                  <MapPin className="w-3.5 h-3.5 mr-1 text-slate-500" />
                  {farm.address_text}
                </p>
              </div>
              <button
                onClick={() => deleteFarm(farm.id)}
                className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-slate-900 transition-colors"
                title="Delete Plot"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-slate-800">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Land Size</span>
                <p className="font-bold text-slate-200">{farm.land_size_acres} Acres</p>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Soil Type</span>
                <p className="font-semibold text-slate-200 capitalize">{farm.soil_type}</p>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Irrigation</span>
                <p className="font-semibold text-slate-200 capitalize">{farm.irrigation_source}</p>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Coordinates</span>
                <p className="font-mono text-[10px] text-slate-300">
                  {farm.latitude.toFixed(2)}, {farm.longitude.toFixed(2)}
                </p>
              </div>
            </div>

            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-1.5">
                Primary Registered Crops
              </span>
              <div className="flex flex-wrap gap-1.5">
                {farm.primary_crops?.map((crop) => (
                  <span
                    key={crop}
                    className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-agri-950/80 text-agri-300 border border-agri-500/40"
                  >
                    {crop}
                  </span>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

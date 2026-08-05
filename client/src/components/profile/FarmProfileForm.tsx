import React, { useState } from "react";
import { useFarmProfiles, FarmProfile } from "../../hooks/useFarmProfiles.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Card } from "../ui/Card.js";
import { Button } from "../ui/Button.js";
import { Input } from "../ui/Input.js";
import { Select } from "../ui/Select.js";
import { Plus } from "lucide-react";

interface FarmProfileFormProps {
  onClose?: () => void;
}

export const FarmProfileForm: React.FC<FarmProfileFormProps> = ({ onClose }) => {
  const { createFarm, isCreating } = useFarmProfiles();
  const { t } = useLanguage();

  const [farmName, setFarmName] = useState("Plot B - North");
  const [addressText, setAddressText] = useState("Village Karnal, Haryana");
  const [latitude, setLatitude] = useState(29.6857);
  const [longitude, setLongitude] = useState(76.9905);
  const [landSizeAcres, setLandSizeAcres] = useState(2.0);
  const [soilType, setSoilType] = useState("black");
  const [irrigationSource, setIrrigationSource] = useState("borewell");
  const [primaryCropsStr, setPrimaryCropsStr] = useState("Mustard, Wheat");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressText || !landSizeAcres) {
      setError("Please fill in all required fields.");
      return;
    }

    setError(null);
    const crops = primaryCropsStr.split(",").map((c) => c.trim()).filter(Boolean);

    try {
      await createFarm({
        farm_name: farmName,
        address_text: addressText,
        latitude: Number(latitude),
        longitude: Number(longitude),
        land_size_acres: Number(landSizeAcres),
        soil_type: soilType,
        irrigation_source: irrigationSource,
        primary_crops: crops.length > 0 ? crops : ["Wheat"],
      });
      if (onClose) onClose();
    } catch (err: any) {
      setError(err.message || "Failed to create farm plot");
    }
  };

  return (
    <Card className="border-agri-500/40 bg-slate-900/90">
      <form onSubmit={handleSubmit} className="space-y-4">
        <h3 className="text-sm font-bold text-agri-400 uppercase tracking-wider">
          {t("profile.add_farm")}
        </h3>

        {error && (
          <div className="p-3 bg-red-950/80 border border-red-500/50 rounded-lg text-xs text-red-300 font-medium">
            {error}
          </div>
        )}

        <Input
          label={t("profile.farm_name")}
          value={farmName}
          onChange={(e) => setFarmName(e.target.value)}
          required
        />

        <Input
          label={t("profile.address")}
          value={addressText}
          onChange={(e) => setAddressText(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Latitude"
            type="number"
            step="any"
            value={latitude}
            onChange={(e) => setLatitude(Number(e.target.value))}
            required
          />
          <Input
            label="Longitude"
            type="number"
            step="any"
            value={longitude}
            onChange={(e) => setLongitude(Number(e.target.value))}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label={t("profile.land_size")}
            type="number"
            step="0.1"
            value={landSizeAcres}
            onChange={(e) => setLandSizeAcres(Number(e.target.value))}
            required
          />
          <Select
            label={t("profile.soil_type")}
            value={soilType}
            onChange={(e) => setSoilType(e.target.value)}
            options={[
              { label: "Alluvial (जलोढ़)", value: "alluvial" },
              { label: "Black (काली मिट्टी)", value: "black" },
              { label: "Red (लाल मिट्टी)", value: "red" },
              { label: "Laterite (लेटेराइट)", value: "laterite" },
              { label: "Arid (शुष्क)", value: "arid" },
              { label: "Saline (क्षारीय)", value: "saline" },
              { label: "Other", value: "other" },
            ]}
          />
        </div>

        <Select
          label={t("profile.irrigation_source")}
          value={irrigationSource}
          onChange={(e) => setIrrigationSource(e.target.value)}
          options={[
            { label: "Borewell", value: "borewell" },
            { label: "Canal", value: "canal" },
            { label: "Rainfed", value: "rainfed" },
            { label: "Drip Irrigation", value: "drip" },
            { label: "Sprinkler", value: "sprinkler" },
          ]}
        />

        <Input
          label={t("profile.primary_crops")}
          value={primaryCropsStr}
          onChange={(e) => setPrimaryCropsStr(e.target.value)}
          required
        />

        <div className="flex justify-end space-x-3 pt-2">
          {onClose && (
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
          )}
          <Button type="submit" loading={isCreating}>
            <Plus className="w-4 h-4 mr-1.5" />
            {t("profile.save_profile")}
          </Button>
        </div>
      </form>
    </Card>
  );
};

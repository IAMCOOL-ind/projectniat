import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFarmProfiles } from "../../hooks/useFarmProfiles.js";
import { useAdvisories } from "../../hooks/useAdvisories.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Card } from "../ui/Card.js";
import { Button } from "../ui/Button.js";
import { Input } from "../ui/Input.js";
import { Select } from "../ui/Select.js";
import { Sparkles, Sprout } from "lucide-react";

export const StructuredAdvisoryForm: React.FC = () => {
  const navigate = useNavigate();
  const { farms } = useFarmProfiles();
  const { submitStructuredAdvisory, isSubmitting } = useAdvisories();
  const { t } = useLanguage();

  const [selectedFarmId, setSelectedFarmId] = useState<string>(farms[0]?.id || "");
  const [cropName, setCropName] = useState<string>("Wheat");
  const [growthStage, setGrowthStage] = useState<string>("vegetative");
  const [concernCategory, setConcernCategory] = useState<string>("pest_infestation");
  const [description, setDescription] = useState<string>("");
  const [landAffected, setLandAffected] = useState<string>("1.0");
  const [error, setError] = useState<string | null>(null);

  // Update selected farm if farms load
  React.useEffect(() => {
    if (farms.length > 0 && !selectedFarmId) {
      setSelectedFarmId(farms[0].id);
      if (farms[0].primary_crops?.length > 0) {
        setCropName(farms[0].primary_crops[0]);
      }
    }
  }, [farms, selectedFarmId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || description.trim().length < 20) {
      setError("Please describe the problem in at least 20 characters.");
      return;
    }

    if (!selectedFarmId) {
      setError("Please select or create a farm profile first.");
      return;
    }

    setError(null);

    try {
      const res = await submitStructuredAdvisory({
        farm_profile_id: selectedFarmId,
        crop_name: cropName,
        growth_stage: growthStage,
        concern_category: concernCategory,
        description,
        land_size_affected_acres: landAffected ? parseFloat(landAffected) : undefined,
      });

      if (res?.id) {
        navigate(`/advisory/${res.id}`);
      }
    } catch (err: any) {
      setError(err.message || "Failed to submit advisory request");
    }
  };

  const activeFarm = farms.find((f) => f.id === selectedFarmId) || farms[0];
  const cropSuggestions = activeFarm?.primary_crops || ["Wheat", "Rice", "Mustard", "Cotton", "Maize"];

  return (
    <Card className="max-w-2xl mx-auto border-agri-500/30">
      <div className="flex items-center space-x-3 pb-4 mb-4 border-b border-slate-800">
        <div className="p-2 bg-agri-600/30 text-agri-400 rounded-xl border border-agri-500/40">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">{t("advisory.new_title")}</h2>
          <p className="text-xs text-slate-400">{t("advisory.new_subtitle")}</p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-950/80 border border-red-500/50 rounded-lg text-xs text-red-300 font-medium mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Farm Plot Selector */}
        {farms.length > 0 && (
          <Select
            label="Select Farm Plot"
            value={selectedFarmId}
            onChange={(e) => setSelectedFarmId(e.target.value)}
            options={farms.map((f) => ({
              label: `${f.farm_name} (${f.land_size_acres} Acres - ${f.address_text})`,
              value: f.id,
            }))}
          />
        )}

        {/* Crop Name */}
        <div>
          <Input
            label={t("advisory.crop_name")}
            placeholder={t("advisory.crop_placeholder")}
            value={cropName}
            onChange={(e) => setCropName(e.target.value)}
            required
          />
          {cropSuggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className="text-[10px] text-slate-400 font-medium mr-1">Quick Select:</span>
              {cropSuggestions.map((crop) => (
                <button
                  type="button"
                  key={crop}
                  onClick={() => setCropName(crop)}
                  className={`px-2 py-0.5 rounded text-xs transition-colors ${
                    cropName.toLowerCase() === crop.toLowerCase()
                      ? "bg-agri-600 text-white font-semibold"
                      : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
                  }`}
                >
                  {crop}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Growth Stage & Concern Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label={t("advisory.growth_stage")}
            value={growthStage}
            onChange={(e) => setGrowthStage(e.target.value)}
            options={[
              { label: "Land Preparation (भूमि तैयारी)", value: "land_preparation" },
              { label: "Sowing / Planting (बुवाई)", value: "sowing" },
              { label: "Germination (अंकुरण)", value: "germination" },
              { label: "Vegetative Growth (वानस्पतिक वृद्धि)", value: "vegetative" },
              { label: "Flowering (फूल आने की अवस्था)", value: "flowering" },
              { label: "Fruiting / Grain Filling (दाना बनने की अवस्था)", value: "fruiting_grain_filling" },
              { label: "Maturity & Harvest (पकने व कटाई अवस्था)", value: "maturity_harvest" },
              { label: "Post-Harvest Storage (कटाई के बाद भंडारण)", value: "post_harvest" },
            ]}
          />

          <Select
            label={t("advisory.concern_category")}
            value={concernCategory}
            onChange={(e) => setConcernCategory(e.target.value)}
            options={[
              { label: "Pest Infestation (कीट प्रकोप)", value: "pest_infestation" },
              { label: "Disease Symptoms (रोग के लक्षण)", value: "disease_symptoms" },
              { label: "Nutrient Deficiency (पोषक तत्वों की कमी)", value: "nutrient_deficiency" },
              { label: "Soil Health (मिट्टी का स्वास्थ्य)", value: "soil_health" },
              { label: "Irrigation & Water (सिंचाई व जल प्रबंधन)", value: "irrigation_water_management" },
              { label: "Sowing & Planting Timing (बुवाई का समय)", value: "sowing_planting_timing" },
              { label: "Weed Management (खरपतवार नियंत्रण)", value: "weed_management" },
              { label: "Post-Harvest Storage (भंडारण की सलाह)", value: "post_harvest_storage" },
              { label: "General Crop Guidance (सामान्य सलाह)", value: "general_crop_guidance" },
            ]}
          />
        </div>

        {/* Affected Land Area */}
        <Input
          label={t("advisory.land_affected")}
          type="number"
          step="0.1"
          placeholder="1.0"
          value={landAffected}
          onChange={(e) => setLandAffected(e.target.value)}
        />

        {/* Problem Description */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
            {t("advisory.description")}
          </label>
          <textarea
            rows={4}
            className="w-full px-3.5 py-2.5 bg-slate-900/80 text-slate-100 placeholder-slate-500 border border-slate-700/80 rounded-lg text-sm transition-all focus:outline-none focus:ring-2 focus:ring-agri-500"
            placeholder={t("advisory.description_placeholder")}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          <p className="text-[11px] text-slate-400">
            {description.length} / 1000 characters (minimum 20)
          </p>
        </div>

        {/* Submit */}
        <Button type="submit" loading={isSubmitting} className="w-full py-3 text-base">
          <Sparkles className="w-5 h-5 mr-2" />
          {isSubmitting ? t("advisory.generating") : t("advisory.submit_request")}
        </Button>
      </form>
    </Card>
  );
};

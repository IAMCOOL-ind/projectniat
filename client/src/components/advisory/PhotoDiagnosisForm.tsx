import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFarmProfiles } from "../../hooks/useFarmProfiles.js";
import { useAdvisories } from "../../hooks/useAdvisories.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Card } from "../ui/Card.js";
import { Button } from "../ui/Button.js";
import { Input } from "../ui/Input.js";
import { Select } from "../ui/Select.js";
import { ImageUploadDropzone } from "./ImageUploadDropzone.js";
import { Camera, Sparkles } from "lucide-react";

export const PhotoDiagnosisForm: React.FC = () => {
  const navigate = useNavigate();
  const { farms } = useFarmProfiles();
  const { submitPhotoDiagnosis, isSubmitting } = useAdvisories();
  const { t } = useLanguage();

  const [selectedFarmId, setSelectedFarmId] = useState<string>(farms[0]?.id || "");
  const [cropName, setCropName] = useState<string>("Wheat");
  const [additionalNotes, setAdditionalNotes] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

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
    if (!selectedFile) {
      setError("Please select or upload a plant photo first.");
      return;
    }

    if (!selectedFarmId) {
      setError("Please select a farm profile.");
      return;
    }

    setError(null);

    try {
      const res = await submitPhotoDiagnosis({
        farm_profile_id: selectedFarmId,
        crop_name: cropName,
        additional_notes: additionalNotes,
        imageFile: selectedFile,
      });

      if (res?.id) {
        navigate(`/advisory/${res.id}`);
      }
    } catch (err: any) {
      setError(err.message || "Failed to analyze photo");
    }
  };

  return (
    <Card className="max-w-2xl mx-auto border-emerald-500/30">
      <div className="flex items-center space-x-3 pb-4 mb-4 border-b border-slate-800">
        <div className="p-2 bg-emerald-600/30 text-emerald-400 rounded-xl border border-emerald-500/40">
          <Camera className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">{t("advisory.diagnose_title")}</h2>
          <p className="text-xs text-slate-400">{t("advisory.diagnose_subtitle")}</p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-950/80 border border-red-500/50 rounded-lg text-xs text-red-300 font-medium mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Dropzone Photo Upload */}
        <ImageUploadDropzone onFileSelect={setSelectedFile} selectedFile={selectedFile} />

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
        <Input
          label={t("advisory.crop_name")}
          placeholder="e.g. Wheat, Tomato, Cotton"
          value={cropName}
          onChange={(e) => setCropName(e.target.value)}
          required
        />

        {/* Additional Notes */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
            {t("advisory.additional_notes")}
          </label>
          <textarea
            rows={3}
            className="w-full px-3.5 py-2.5 bg-slate-900/80 text-slate-100 placeholder-slate-500 border border-slate-700/80 rounded-lg text-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="e.g. Yellow spots appeared 3 days ago on lower leaves after rain..."
            value={additionalNotes}
            onChange={(e) => setAdditionalNotes(e.target.value)}
          />
        </div>

        {/* Submit */}
        <Button type="submit" loading={isSubmitting} className="w-full py-3 text-base bg-emerald-600 hover:bg-emerald-500">
          <Sparkles className="w-5 h-5 mr-2" />
          {isSubmitting ? t("advisory.generating") : t("advisory.submit_diagnose")}
        </Button>
      </form>
    </Card>
  );
};

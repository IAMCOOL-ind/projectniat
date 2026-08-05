import React from "react";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Input } from "../ui/Input.js";
import { Select } from "../ui/Select.js";
import { Search } from "lucide-react";

interface PriceLookupFormProps {
  cropName: string;
  mandiName: string;
  onCropChange: (crop: string) => void;
  onMandiChange: (mandi: string) => void;
}

export const PriceLookupForm: React.FC<PriceLookupFormProps> = ({
  cropName,
  mandiName,
  onCropChange,
  onMandiChange,
}) => {
  const { t } = useLanguage();

  return (
    <div className="glass-card p-4 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-4 items-end mb-4">
      <Select
        label={t("market.select_crop")}
        value={cropName}
        onChange={(e) => onCropChange(e.target.value)}
        options={[
          { label: "All Crops", value: "" },
          { label: "Wheat (गेहूं)", value: "Wheat" },
          { label: "Rice / Paddy (धान)", value: "Rice" },
          { label: "Mustard (सरसों)", value: "Mustard" },
          { label: "Cotton (कपास)", value: "Cotton" },
          { label: "Maize (मक्का)", value: "Maize" },
        ]}
      />

      <Input
        label={t("market.select_mandi")}
        placeholder="e.g. Karnal Mandi, Khanna Mandi"
        value={mandiName}
        onChange={(e) => onMandiChange(e.target.value)}
      />
    </div>
  );
};

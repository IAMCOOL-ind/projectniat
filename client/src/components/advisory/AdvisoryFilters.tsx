import React from "react";
import { AdvisoryFilters } from "../../hooks/useAdvisories.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Input } from "../ui/Input.js";
import { Select } from "../ui/Select.js";
import { Search, Filter, RefreshCw } from "lucide-react";

interface AdvisoryFiltersProps {
  filters: AdvisoryFilters;
  onFilterChange: (newFilters: AdvisoryFilters) => void;
  onReset: () => void;
}

export const AdvisoryFiltersBar: React.FC<AdvisoryFiltersProps> = ({
  filters,
  onFilterChange,
  onReset,
}) => {
  const { t } = useLanguage();

  return (
    <div className="glass-card p-4 rounded-xl mb-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end">
      <Input
        label="Filter Crop"
        placeholder="e.g. Wheat, Tomato"
        value={filters.crop_name || ""}
        onChange={(e) => onFilterChange({ ...filters, crop_name: e.target.value, page: 1 })}
      />

      <Select
        label="Advisory Type"
        value={filters.advisory_type || ""}
        onChange={(e) => onFilterChange({ ...filters, advisory_type: e.target.value, page: 1 })}
        options={[
          { label: "All Types", value: "" },
          { label: "Structured Form", value: "structured" },
          { label: "Photo Diagnosis", value: "diagnosis" },
          { label: "Weather Guidance", value: "weather" },
          { label: "Market Trend", value: "market" },
        ]}
      />

      <Input
        label="From Date"
        type="date"
        value={filters.date_from || ""}
        onChange={(e) => onFilterChange({ ...filters, date_from: e.target.value, page: 1 })}
      />

      <div className="flex space-x-2">
        <button
          onClick={onReset}
          className="w-full flex items-center justify-center space-x-1 px-3 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Filters</span>
        </button>
      </div>
    </div>
  );
};

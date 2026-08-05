import React, { useState } from "react";
import { useAdvisories, AdvisoryFilters } from "../hooks/useAdvisories.js";
import { useLanguage } from "../i18n/LanguageContext.js";
import { AdvisoryFiltersBar } from "../components/advisory/AdvisoryFilters.js";
import { AdvisoryHistoryTable } from "../components/advisory/AdvisoryHistoryTable.js";
import { Spinner } from "../components/ui/Spinner.js";
import { History, FilePlus } from "lucide-react";
import { Link } from "react-router-dom";

export const AdvisoryHistoryPage: React.FC = () => {
  const { t } = useLanguage();
  const [filters, setFilters] = useState<AdvisoryFilters>({
    page: 1,
    limit: 10,
  });

  const { advisories, meta, isLoading, refetch } = useAdvisories(filters);

  const handleReset = () => {
    setFilters({ page: 1, limit: 10 });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-agri-400 font-bold text-sm mb-1">
            <History className="w-5 h-5" />
            <span>{t("nav.history")}</span>
          </div>
          <h1 className="text-xl font-extrabold text-slate-100">Past Crop Advisory Reports</h1>
          <p className="text-xs text-slate-400">View, search, and filter all previous AI agronomist logs</p>
        </div>

        <Link
          to="/advisory/new"
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-agri-600 hover:bg-agri-500 text-white text-xs font-semibold rounded-xl transition-all shadow-lg shadow-agri-950/50"
        >
          <FilePlus className="w-4 h-4" />
          <span>New Advisory</span>
        </Link>
      </div>

      <AdvisoryFiltersBar
        filters={filters}
        onFilterChange={setFilters}
        onReset={handleReset}
      />

      {isLoading ? (
        <Spinner size="md" />
      ) : (
        <AdvisoryHistoryTable
          advisories={advisories}
          meta={meta}
          onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))}
        />
      )}
    </div>
  );
};

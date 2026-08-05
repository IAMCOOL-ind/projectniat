import React from "react";
import { useAuth } from "../hooks/useAuth.js";
import { useFarmProfiles } from "../hooks/useFarmProfiles.js";
import { useLanguage } from "../i18n/LanguageContext.js";
import { WeatherSnapshotCard } from "../components/dashboard/WeatherSnapshotCard.js";
import { QuickActionCards } from "../components/dashboard/QuickActionCards.js";
import { RecentAdvisoriesList } from "../components/dashboard/RecentAdvisoriesList.js";
import { Link } from "react-router-dom";
import { MapPin, Sprout, ArrowRight } from "lucide-react";

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { farms } = useFarmProfiles();
  const { t } = useLanguage();

  const primaryFarm = farms[0];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 rounded-2xl border-agri-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-agri-950/40">
        <div>
          <div className="flex items-center space-x-2 text-agri-400 font-semibold text-xs uppercase tracking-wider mb-1">
            <Sprout className="w-4 h-4" />
            <span>AgriAdvisor AI Portal</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100">
            {t("dashboard.welcome")}, {user?.full_name || "Farmer"}!
          </h1>
          <p className="text-xs text-slate-400 mt-1">{t("dashboard.summary_subtitle")}</p>
        </div>

        {primaryFarm && (
          <div className="bg-slate-900/90 px-4 py-3 rounded-xl border border-slate-800 flex items-center space-x-3 shrink-0">
            <MapPin className="w-5 h-5 text-agri-400" />
            <div className="text-xs">
              <span className="font-bold text-slate-200 block">{primaryFarm.farm_name}</span>
              <span className="text-slate-400">{primaryFarm.land_size_acres} Acres • {primaryFarm.soil_type}</span>
            </div>
          </div>
        )}
      </div>

      {/* Grid: Weather Snapshot + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <WeatherSnapshotCard farmProfileId={primaryFarm?.id} />
        </div>
        <div className="lg:col-span-2">
          <QuickActionCards />
        </div>
      </div>

      {/* Recent Advisories Section */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-100">{t("dashboard.recent_advisories")}</h2>
          <Link to="/advisory/history" className="text-xs font-semibold text-agri-400 hover:underline flex items-center">
            <span>{t("dashboard.view_all")}</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>
        <RecentAdvisoriesList />
      </div>
    </div>
  );
};

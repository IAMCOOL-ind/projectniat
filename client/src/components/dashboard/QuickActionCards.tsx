import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Card } from "../ui/Card.js";
import { FilePlus, Camera, CloudSun, TrendingUp } from "lucide-react";

export const QuickActionCards: React.FC = () => {
  const { t } = useLanguage();

  const actions = [
    {
      to: "/advisory/new",
      title: t("dashboard.ask_advisory"),
      desc: t("dashboard.ask_advisory_desc"),
      icon: FilePlus,
      color: "from-agri-950/80 to-slate-900 border-agri-500/40 text-agri-400",
    },
    {
      to: "/advisory/diagnose",
      title: t("dashboard.diagnose_photo"),
      desc: t("dashboard.diagnose_photo_desc"),
      icon: Camera,
      color: "from-emerald-950/80 to-slate-900 border-emerald-500/40 text-emerald-400",
    },
    {
      to: "/weather",
      title: t("weather.title"),
      desc: t("weather.subtitle"),
      icon: CloudSun,
      color: "from-blue-950/80 to-slate-900 border-blue-500/40 text-blue-400",
    },
    {
      to: "/market-prices",
      title: t("market.title"),
      desc: t("market.subtitle"),
      icon: TrendingUp,
      color: "from-amber-950/80 to-slate-900 border-amber-500/40 text-amber-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {actions.map((act) => {
        const Icon = act.icon;
        return (
          <Link key={act.to} to={act.to}>
            <Card hoverable className={`bg-gradient-to-br ${act.color} border transition-all h-full`}>
              <div className="flex items-start space-x-3">
                <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-base text-slate-100">{act.title}</h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{act.desc}</p>
                </div>
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
};

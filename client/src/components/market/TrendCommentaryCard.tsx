import React from "react";
import { Card } from "../ui/Card.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { TrendingUp, TrendingDown, Minus, Sparkles } from "lucide-react";

interface TrendCommentaryCardProps {
  aiTrend: {
    trend_summary: string;
    trend_direction: "rising" | "falling" | "stable" | "insufficient_data";
  };
}

export const TrendCommentaryCard: React.FC<TrendCommentaryCardProps> = ({ aiTrend }) => {
  const { t } = useLanguage();

  const directionIcons = {
    rising: <TrendingUp className="w-5 h-5 text-emerald-400" />,
    falling: <TrendingDown className="w-5 h-5 text-rose-400" />,
    stable: <Minus className="w-5 h-5 text-amber-400" />,
    insufficient_data: <Minus className="w-5 h-5 text-slate-400" />,
  };

  const directionBadges = {
    rising: "bg-emerald-950/80 text-emerald-400 border-emerald-500/40",
    falling: "bg-rose-950/80 text-rose-400 border-rose-500/40",
    stable: "bg-amber-950/80 text-amber-400 border-amber-500/40",
    insufficient_data: "bg-slate-900 text-slate-400 border-slate-700",
  };

  return (
    <Card className="border-agri-500/40 bg-slate-900/90 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-agri-400 font-bold text-sm">
          <Sparkles className="w-5 h-5" />
          <h3>{t("market.trend_summary")}</h3>
        </div>

        <span
          className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase border ${
            directionBadges[aiTrend.trend_direction] || directionBadges.stable
          }`}
        >
          {directionIcons[aiTrend.trend_direction]}
          <span>{aiTrend.trend_direction.replace("_", " ")}</span>
        </span>
      </div>

      <p className="text-xs text-slate-200 leading-relaxed bg-slate-950/80 p-4 rounded-xl border border-slate-800">
        "{aiTrend.trend_summary}"
      </p>
    </Card>
  );
};

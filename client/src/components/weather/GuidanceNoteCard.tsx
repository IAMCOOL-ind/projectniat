import React from "react";
import { Card } from "../ui/Card.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Sparkles, Droplets, AlertTriangle } from "lucide-react";

interface GuidanceNoteCardProps {
  guidance: {
    guidance_note: string;
    irrigation_recommendation: string;
    spray_window_warning: string | null;
  };
}

export const GuidanceNoteCard: React.FC<GuidanceNoteCardProps> = ({ guidance }) => {
  const { t } = useLanguage();

  return (
    <Card className="border-agri-500/40 bg-slate-900/90 space-y-4">
      <div className="flex items-center space-x-2 text-agri-400 font-bold text-sm">
        <Sparkles className="w-5 h-5" />
        <h3>{t("weather.guidance_card")}</h3>
      </div>

      <p className="text-sm text-slate-200 leading-relaxed bg-slate-950/80 p-4 rounded-xl border border-slate-800">
        "{guidance.guidance_note}"
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
        <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex items-start space-x-3">
          <Droplets className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-slate-300">{t("weather.irrigation_rec")}</p>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">{guidance.irrigation_recommendation}</p>
          </div>
        </div>

        {guidance.spray_window_warning ? (
          <div className="p-3 bg-amber-950/80 rounded-xl border border-amber-500/40 flex items-start space-x-3 text-amber-300">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold">{t("weather.spray_warning")}</p>
              <p className="text-xs mt-1 leading-relaxed">{guidance.spray_window_warning}</p>
            </div>
          </div>
        ) : (
          <div className="p-3 bg-emerald-950/40 rounded-xl border border-emerald-500/30 flex items-start space-x-3 text-emerald-300">
            <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold">Spray Window Open</p>
              <p className="text-xs text-slate-400 mt-1">Foliar treatments may be safely applied under dry conditions today.</p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

import React from "react";
import { AdvisoryReport } from "../../hooks/useAdvisories.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Card } from "../ui/Card.js";
import { ConfidenceBadge } from "../ui/ConfidenceBadge.js";
import {
  AlertTriangle,
  CheckCircle2,
  Calendar,
  ShieldAlert,
  Sprout,
  Camera,
  Info,
  Clock,
} from "lucide-react";

interface AdvisoryReportCardProps {
  advisory: AdvisoryReport;
}

export const AdvisoryReportCard: React.FC<AdvisoryReportCardProps> = ({ advisory }) => {
  const { t } = useLanguage();

  const priorityStyles = {
    immediate: "bg-red-950/80 text-red-400 border-red-500/40",
    this_week: "bg-amber-950/80 text-amber-400 border-amber-500/40",
    monitor: "bg-blue-950/80 text-blue-400 border-blue-500/40",
  };

  const priorityLabels = {
    immediate: "Immediate Action Required",
    this_week: "Action Within 7 Days",
    monitor: "Monitor & Observe",
  };

  const rawAi = advisory.raw_ai_response || {};

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Banner */}
      <Card className="border-agri-500/40 bg-gradient-to-r from-slate-900 via-slate-900 to-agri-950/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3">
            <div className="p-3 bg-agri-600/30 text-agri-400 rounded-2xl border border-agri-500/40 shrink-0">
              {advisory.advisory_type === "diagnosis" ? (
                <Camera className="w-8 h-8" />
              ) : (
                <Sprout className="w-8 h-8" />
              )}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-bold text-slate-100">{advisory.crop_name}</h1>
                <span className="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wide bg-slate-800 text-slate-300 border border-slate-700">
                  {advisory.advisory_type}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1" />
                Submitted on {new Date(advisory.created_at).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <ConfidenceBadge confidence={advisory.ai_confidence} />
          </div>
        </div>
      </Card>

      {/* Image Preview if Photo Diagnosis */}
      {advisory.image_url && (
        <Card className="overflow-hidden p-3 border-slate-800">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Uploaded Plant Sample
          </p>
          <img
            src={advisory.image_url}
            alt="Uploaded plant sample"
            className="w-full max-h-96 object-cover rounded-xl border border-slate-800"
          />
        </Card>
      )}

      {/* Primary Diagnosis (if present) */}
      {rawAi.diagnosis && (
        <div className="p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-xl flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-emerald-400">
                Identified Diagnosis / Issue
              </p>
              <h3 className="text-base font-bold text-slate-100">{rawAi.diagnosis}</h3>
            </div>
          </div>
        </div>
      )}

      {/* Executive Summary */}
      <Card>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-agri-400 mb-2">
          {t("advisory.summary")}
        </h3>
        <p className="text-sm text-slate-200 leading-relaxed bg-slate-900/80 p-4 rounded-xl border border-slate-800">
          {advisory.ai_summary}
        </p>
      </Card>

      {/* Likely Causes */}
      {rawAi.likely_causes && rawAi.likely_causes.length > 0 && (
        <Card>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-3 flex items-center">
            <Info className="w-4 h-4 mr-1.5 text-blue-400" />
            {t("advisory.likely_causes")}
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {rawAi.likely_causes.map((cause: string, idx: number) => (
              <li
                key={idx}
                className="flex items-start space-x-2 text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                <span>{cause}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Recommended Action Plan */}
      <Card>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-agri-400 mb-4 flex items-center">
          <CheckCircle2 className="w-4 h-4 mr-1.5 text-agri-400" />
          {t("advisory.recommended_actions")}
        </h3>
        <div className="space-y-3">
          {advisory.ai_recommended_actions?.map((act, idx) => (
            <div
              key={idx}
              className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-bold text-slate-100 flex items-center">
                  <span className="w-6 h-6 rounded-full bg-agri-950 text-agri-400 text-xs font-bold flex items-center justify-center mr-2 border border-agri-500/40">
                    {idx + 1}
                  </span>
                  {act.title}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                    priorityStyles[act.priority] || priorityStyles.monitor
                  }`}
                >
                  {priorityLabels[act.priority] || act.priority}
                </span>
              </div>
              <p className="text-xs text-slate-300 pl-8 leading-relaxed">{act.detail}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Safety Warnings */}
      {advisory.ai_safety_warnings && advisory.ai_safety_warnings.length > 0 && (
        <div className="p-5 bg-red-950/60 border border-red-500/40 rounded-xl space-y-2">
          <div className="flex items-center space-x-2 text-red-400 font-bold text-sm">
            <ShieldAlert className="w-5 h-5" />
            <h3>{t("advisory.safety_warnings")}</h3>
          </div>
          <ul className="space-y-1.5 pt-1 pl-7">
            {advisory.ai_safety_warnings.map((warn, idx) => (
              <li key={idx} className="text-xs text-red-200 list-disc leading-relaxed">
                {warn}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Follow-up Timeline & KVK Disclaimer Footer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {advisory.follow_up_days && (
          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 flex items-center space-x-3">
            <Clock className="w-6 h-6 text-amber-400 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-slate-300">{t("advisory.follow_up")}</p>
              <p className="text-xs text-slate-400">
                {t("advisory.follow_up_text", { days: advisory.follow_up_days })}
              </p>
            </div>
          </div>
        )}

        <div className="p-4 bg-slate-900/90 rounded-xl border border-amber-500/30 flex items-start space-x-3 text-xs text-slate-300">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{t("advisory.kvk_disclaimer")}</p>
        </div>
      </div>
    </div>
  );
};

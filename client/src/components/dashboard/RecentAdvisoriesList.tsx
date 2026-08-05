import React from "react";
import { useAdvisories } from "../../hooks/useAdvisories.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Card } from "../ui/Card.js";
import { ConfidenceBadge } from "../ui/ConfidenceBadge.js";
import { EmptyState } from "../ui/EmptyState.js";
import { Spinner } from "../ui/Spinner.js";
import { Link } from "react-router-dom";
import { FileText, Camera, Calendar, ArrowRight } from "lucide-react";

export const RecentAdvisoriesList: React.FC = () => {
  const { advisories, isLoading } = useAdvisories({ limit: 3 });
  const { t } = useLanguage();

  if (isLoading) {
    return <Spinner size="sm" />;
  }

  if (!advisories || advisories.length === 0) {
    return (
      <EmptyState
        title="No advisories yet"
        description="Submit a structured crop query or upload a plant photo to receive AI guidance."
        action={
          <Link
            to="/advisory/new"
            className="px-4 py-2 bg-agri-600 hover:bg-agri-500 text-white font-semibold text-xs rounded-lg transition-colors inline-block"
          >
            + Create First Advisory
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {advisories.map((item) => (
        <Link key={item.id} to={`/advisory/${item.id}`}>
          <Card hoverable className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-agri-400 shrink-0 mt-0.5">
                {item.advisory_type === "diagnosis" ? (
                  <Camera className="w-5 h-5" />
                ) : (
                  <FileText className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-semibold text-slate-100 truncate">{item.crop_name}</h4>
                  <span className="text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                    {item.advisory_type}
                  </span>
                </div>
                <p className="text-xs text-slate-300 line-clamp-1 mt-1 leading-snug">
                  {item.ai_summary}
                </p>
                <div className="flex items-center space-x-3 mt-2 text-[11px] text-slate-400">
                  <span className="flex items-center">
                    <Calendar className="w-3 h-3 mr-1" />
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                  {item.growth_stage && (
                    <span className="capitalize">{item.growth_stage.replace(/_/g, " ")}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end space-x-3 pt-2 sm:pt-0 border-t sm:border-0 border-slate-800/80">
              <ConfidenceBadge confidence={item.ai_confidence} />
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-agri-400 transition-colors" />
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
};

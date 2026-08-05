import React from "react";
import { AdvisoryReport, AdvisoryFilters } from "../../hooks/useAdvisories.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { ConfidenceBadge } from "../ui/ConfidenceBadge.js";
import { EmptyState } from "../ui/EmptyState.js";
import { Link } from "react-router-dom";
import { FileText, Camera, Calendar, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

interface AdvisoryHistoryTableProps {
  advisories: AdvisoryReport[];
  meta: { total: number; page: number; limit: number };
  onPageChange: (newPage: number) => void;
}

export const AdvisoryHistoryTable: React.FC<AdvisoryHistoryTableProps> = ({
  advisories,
  meta,
  onPageChange,
}) => {
  const { t } = useLanguage();

  if (!advisories || advisories.length === 0) {
    return (
      <EmptyState
        title="No past advisories found"
        description="Try adjusting your filter search criteria or create a new advisory."
        action={
          <Link
            to="/advisory/new"
            className="px-4 py-2 bg-agri-600 hover:bg-agri-500 text-white font-semibold text-xs rounded-lg transition-colors inline-block"
          >
            + Create New Advisory
          </Link>
        }
      />
    );
  }

  const totalPages = Math.ceil(meta.total / meta.limit) || 1;

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-slate-800 glass-card">
        <table className="w-full text-left border-collapse min-w-[650px]">
          <thead>
            <tr className="bg-slate-900/90 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4">Crop</th>
              <th className="py-3.5 px-4">Advisory Type</th>
              <th className="py-3.5 px-4">AI Summary</th>
              <th className="py-3.5 px-4">Confidence</th>
              <th className="py-3.5 px-4 text-right">View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {advisories.map((row) => (
              <tr key={row.id} className="hover:bg-slate-900/60 transition-colors">
                <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap">
                  <div className="flex items-center space-x-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>{new Date(row.created_at).toLocaleDateString()}</span>
                  </div>
                </td>

                <td className="py-3.5 px-4 font-semibold text-slate-100 whitespace-nowrap">
                  {row.crop_name}
                </td>

                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-slate-900 text-slate-300 border border-slate-800">
                    {row.advisory_type === "diagnosis" ? (
                      <Camera className="w-3 h-3 mr-1 text-emerald-400" />
                    ) : (
                      <FileText className="w-3 h-3 mr-1 text-agri-400" />
                    )}
                    {row.advisory_type}
                  </span>
                </td>

                <td className="py-3.5 px-4 text-slate-300 max-w-xs truncate">
                  {row.ai_summary}
                </td>

                <td className="py-3.5 px-4 whitespace-nowrap">
                  <ConfidenceBadge confidence={row.ai_confidence} />
                </td>

                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <Link
                    to={`/advisory/${row.id}`}
                    className="inline-flex items-center space-x-1 text-agri-400 hover:text-agri-300 font-semibold hover:underline"
                  >
                    <span>Detail</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 px-1 text-xs text-slate-400">
          <span>
            Showing Page {meta.page} of {totalPages} ({meta.total} records)
          </span>
          <div className="flex items-center space-x-2">
            <button
              disabled={meta.page <= 1}
              onClick={() => onPageChange(meta.page - 1)}
              className="p-2 bg-slate-900 border border-slate-800 rounded-lg disabled:opacity-40 hover:bg-slate-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={meta.page >= totalPages}
              onClick={() => onPageChange(meta.page + 1)}
              className="p-2 bg-slate-900 border border-slate-800 rounded-lg disabled:opacity-40 hover:bg-slate-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

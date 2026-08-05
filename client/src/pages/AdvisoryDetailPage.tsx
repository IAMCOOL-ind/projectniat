import React from "react";
import { useParams, Link } from "react-router-dom";
import { useAdvisoryDetail } from "../hooks/useAdvisories.js";
import { AdvisoryReportCard } from "../components/advisory/AdvisoryReportCard.js";
import { Spinner } from "../components/ui/Spinner.js";
import { ArrowLeft } from "lucide-react";

export const AdvisoryDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: advisory, isLoading, error } = useAdvisoryDetail(id);

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Link
          to="/advisory/history"
          className="inline-flex items-center text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to History
        </Link>
      </div>

      {isLoading ? (
        <Spinner size="lg" />
      ) : error || !advisory ? (
        <div className="p-6 bg-red-950/80 border border-red-500/50 rounded-xl text-center text-red-300">
          <p className="text-sm font-semibold">Advisory Report Not Found</p>
          <p className="text-xs mt-1 text-slate-400">The requested advisory ID does not exist or access is restricted.</p>
        </div>
      ) : (
        <AdvisoryReportCard advisory={advisory} />
      )}
    </div>
  );
};

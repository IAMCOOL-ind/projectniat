import React from "react";
import { ShieldCheck, ShieldAlert, Shield } from "lucide-react";

interface ConfidenceBadgeProps {
  confidence: "low" | "medium" | "high";
  showIcon?: boolean;
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({ confidence, showIcon = true }) => {
  const styles = {
    high: "bg-emerald-950/80 text-emerald-400 border-emerald-500/40",
    medium: "bg-amber-950/80 text-amber-400 border-amber-500/40",
    low: "bg-rose-950/80 text-rose-400 border-rose-500/40",
  };

  const icons = {
    high: <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-400" />,
    medium: <Shield className="w-3.5 h-3.5 mr-1 text-amber-400" />,
    low: <ShieldAlert className="w-3.5 h-3.5 mr-1 text-rose-400" />,
  };

  const labels = {
    high: "High Confidence",
    medium: "Medium Confidence",
    low: "Low Confidence",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[confidence]}`}
    >
      {showIcon && icons[confidence]}
      {labels[confidence]}
    </span>
  );
};

import React from "react";
import { Link } from "react-router-dom";
import { Sprout } from "lucide-react";

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center space-y-4">
      <div className="p-4 bg-slate-900 rounded-full border border-slate-800 text-slate-500">
        <Sprout className="w-12 h-12" />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-100">404 - Page Not Found</h1>
      <p className="text-xs text-slate-400 max-w-sm">
        The agricultural advisory route you requested does not exist or has been moved.
      </p>
      <Link
        to="/dashboard"
        className="px-5 py-2.5 bg-agri-600 hover:bg-agri-500 text-white font-semibold text-xs rounded-xl transition-all shadow-lg"
      >
        Return to Dashboard
      </Link>
    </div>
  );
};

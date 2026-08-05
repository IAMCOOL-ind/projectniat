import React from "react";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Languages } from "lucide-react";

export const LanguageToggle: React.FC = () => {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center bg-slate-900 border border-slate-700/80 rounded-lg p-1 text-xs">
      <Languages className="w-4 h-4 text-agri-400 ml-1.5 mr-1" />
      <button
        onClick={() => setLanguage("en")}
        className={`px-2.5 py-1 rounded font-medium transition-all ${
          language === "en"
            ? "bg-agri-600 text-white font-bold shadow"
            : "text-slate-400 hover:text-slate-200"
        }`}
      >
        English
      </button>
      <button
        onClick={() => setLanguage("hi")}
        className={`px-2.5 py-1 rounded font-medium transition-all ${
          language === "hi"
            ? "bg-agri-600 text-white font-bold shadow"
            : "text-slate-400 hover:text-slate-200"
        }`}
      >
        हिन्दी
      </button>
    </div>
  );
};

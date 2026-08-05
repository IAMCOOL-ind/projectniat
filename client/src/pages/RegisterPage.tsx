import React from "react";
import { useNavigate } from "react-router-dom";
import { RegisterForm } from "../components/auth/RegisterForm.js";
import { LanguageToggle } from "../components/layout/LanguageToggle.js";
import { useLanguage } from "../i18n/LanguageContext.js";
import { Card } from "../components/ui/Card.js";
import { Sprout } from "lucide-react";

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden py-10">
      <div className="absolute top-6 right-6">
        <LanguageToggle />
      </div>

      <div className="w-full max-w-lg space-y-6 relative z-10">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-agri-600/30 text-agri-400 rounded-2xl border border-agri-500/40 mb-2">
            <Sprout className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-100">{t("auth.register_title")}</h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
            {t("auth.register_subtitle")}
          </p>
        </div>

        <Card className="border-agri-500/30">
          <RegisterForm onSwitchToLogin={() => navigate("/login")} />
        </Card>
      </div>
    </div>
  );
};

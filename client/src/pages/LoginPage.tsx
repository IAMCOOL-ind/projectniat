import React from "react";
import { useNavigate } from "react-router-dom";
import { LoginForm } from "../components/auth/LoginForm.js";
import { LanguageToggle } from "../components/layout/LanguageToggle.js";
import { useLanguage } from "../i18n/LanguageContext.js";
import { Card } from "../components/ui/Card.js";
import { Sprout } from "lucide-react";

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background Glow Overlay */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-agri-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="absolute top-6 right-6">
        <LanguageToggle />
      </div>

      <div className="w-full max-w-md space-y-6 relative z-10">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-agri-600/30 text-agri-400 rounded-2xl border border-agri-500/40 mb-2 glow-agri">
            <Sprout className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-100">{t("auth.login_title")}</h1>
          <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
            {t("auth.login_subtitle")}
          </p>
        </div>

        <Card className="border-agri-500/30">
          <LoginForm onSwitchToRegister={() => navigate("/register")} />
        </Card>
      </div>
    </div>
  );
};

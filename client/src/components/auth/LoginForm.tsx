import React, { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Button } from "../ui/Button.js";
import { Input } from "../ui/Input.js";
import { LogIn } from "lucide-react";

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSwitchToRegister }) => {
  const { login } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await login(email, password);
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Login failed");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-950/80 border border-red-500/50 rounded-lg text-xs text-red-300 font-medium">
          {error}
        </div>
      )}

      <Input
        label={t("auth.email")}
        type="email"
        placeholder="farmer@agriadvisor.app"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <Input
        label={t("auth.password")}
        type="password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      <Button type="submit" loading={loading} className="w-full">
        <LogIn className="w-4 h-4 mr-2" />
        {t("auth.login_btn")}
      </Button>

      <div className="text-center pt-2">
        <span className="text-xs text-slate-400 mr-1.5">{t("auth.no_account")}</span>
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="text-xs font-semibold text-agri-400 hover:underline"
        >
          {t("auth.register_title")}
        </button>
      </div>
    </form>
  );
};

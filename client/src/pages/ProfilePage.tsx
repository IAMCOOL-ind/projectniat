import React, { useState } from "react";
import { useAuth } from "../hooks/useAuth.js";
import { useLanguage } from "../i18n/LanguageContext.js";
import { FarmProfileList } from "../components/profile/FarmProfileList.js";
import { Card } from "../components/ui/Card.js";
import { Button } from "../components/ui/Button.js";
import { Input } from "../components/ui/Input.js";
import { Select } from "../components/ui/Select.js";
import { User, CheckCircle } from "lucide-react";

export const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { t } = useLanguage();

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [language, setLanguage] = useState<"en" | "hi">(user?.preferred_language || "en");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    const res = await updateProfile({
      full_name: fullName,
      phone,
      preferred_language: language,
    });
    setLoading(false);

    if (res.success) {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Account Info Card */}
      <Card className="border-agri-500/40">
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="flex items-center space-x-2 text-agri-400 font-bold text-sm border-b border-slate-800 pb-3">
            <User className="w-5 h-5" />
            <h3>Farmer Account Credentials</h3>
          </div>

          {success && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-500/50 rounded-lg text-xs text-emerald-300 font-medium flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>Profile details updated successfully!</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t("auth.full_name")}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input
              label={t("auth.phone")}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <Select
            label={t("auth.preferred_language")}
            value={language}
            onChange={(e) => setLanguage(e.target.value as "en" | "hi")}
            options={[
              { label: "English", value: "en" },
              { label: "हिन्दी (Hindi)", value: "hi" },
            ]}
          />

          <div className="flex justify-end pt-2">
            <Button type="submit" loading={loading}>
              Save User Profile
            </Button>
          </div>
        </form>
      </Card>

      {/* Farm Plots List */}
      <FarmProfileList />
    </div>
  );
};

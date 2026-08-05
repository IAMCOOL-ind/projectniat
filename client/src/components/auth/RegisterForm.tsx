import React, { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Button } from "../ui/Button.js";
import { Input } from "../ui/Input.js";
import { Select } from "../ui/Select.js";
import { UserPlus, ArrowRight, ArrowLeft } from "lucide-react";

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({ onSwitchToLogin }) => {
  const { register } = useAuth();
  const { t } = useLanguage();

  const [step, setStep] = useState<1 | 2>(1);

  // Step 1 Account State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredLang, setPreferredLang] = useState<"en" | "hi">("en");

  // Step 2 Farm Profile State
  const [farmName, setFarmName] = useState("My Farm Plot");
  const [addressText, setAddressText] = useState("Village Rampur, District Karnal");
  const [latitude, setLatitude] = useState(29.6857);
  const [longitude, setLongitude] = useState(76.9905);
  const [landSizeAcres, setLandSizeAcres] = useState(3.5);
  const [soilType, setSoilType] = useState("alluvial");
  const [irrigationSource, setIrrigationSource] = useState("borewell");
  const [primaryCropsStr, setPrimaryCropsStr] = useState("Wheat, Rice, Mustard");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !fullName) {
      setError("Please fill in all account fields.");
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressText || !landSizeAcres || !primaryCropsStr) {
      setError("Please fill in all farm profile fields.");
      return;
    }

    setLoading(true);
    setError(null);

    const cropsArray = primaryCropsStr.split(",").map((c) => c.trim()).filter(Boolean);

    const payload = {
      email,
      password,
      full_name: fullName,
      phone,
      preferred_language: preferredLang,
      farm: {
        farm_name: farmName,
        address_text: addressText,
        latitude: Number(latitude),
        longitude: Number(longitude),
        land_size_acres: Number(landSizeAcres),
        soil_type: soilType,
        irrigation_source: irrigationSource,
        primary_crops: cropsArray.length > 0 ? cropsArray : ["Wheat"],
      },
    };

    const res = await register(payload);
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Registration failed");
    }
  };

  return (
    <div className="space-y-4">
      {/* Progress Steps Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-2">
        <div className={`flex items-center space-x-2 text-xs font-semibold ${step === 1 ? "text-agri-400" : "text-slate-500"}`}>
          <span className="w-5 h-5 rounded-full bg-agri-950 border border-agri-500 flex items-center justify-center">1</span>
          <span>{t("auth.step_account")}</span>
        </div>
        <div className={`flex items-center space-x-2 text-xs font-semibold ${step === 2 ? "text-agri-400" : "text-slate-500"}`}>
          <span className="w-5 h-5 rounded-full bg-agri-950 border border-agri-500 flex items-center justify-center">2</span>
          <span>{t("auth.step_farm")}</span>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-950/80 border border-red-500/50 rounded-lg text-xs text-red-300 font-medium">
          {error}
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleNextStep} className="space-y-3.5">
          <Input
            label={t("auth.full_name")}
            placeholder="e.g. Rajesh Kumar"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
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
            placeholder="Minimum 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Input
            label={t("auth.phone")}
            placeholder="+91 9876543210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Select
            label={t("auth.preferred_language")}
            value={preferredLang}
            onChange={(e) => setPreferredLang(e.target.value as "en" | "hi")}
            options={[
              { label: "English", value: "en" },
              { label: "हिन्दी (Hindi)", value: "hi" },
            ]}
          />

          <Button type="submit" className="w-full">
            <span>Next: {t("auth.step_farm")}</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>

          <div className="text-center pt-2">
            <span className="text-xs text-slate-400 mr-1.5">{t("auth.have_account")}</span>
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-xs font-semibold text-agri-400 hover:underline"
            >
              {t("auth.login_btn")}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleFinalSubmit} className="space-y-3.5">
          <Input
            label={t("profile.farm_name")}
            value={farmName}
            onChange={(e) => setFarmName(e.target.value)}
            required
          />
          <Input
            label={t("profile.address")}
            value={addressText}
            onChange={(e) => setAddressText(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Latitude"
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(Number(e.target.value))}
              required
            />
            <Input
              label="Longitude"
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(Number(e.target.value))}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label={t("profile.land_size")}
              type="number"
              step="0.1"
              value={landSizeAcres}
              onChange={(e) => setLandSizeAcres(Number(e.target.value))}
              required
            />
            <Select
              label={t("profile.soil_type")}
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              options={[
                { label: "Alluvial (जलोढ़)", value: "alluvial" },
                { label: "Black (काली मिट्टी)", value: "black" },
                { label: "Red (लाल मिट्टी)", value: "red" },
                { label: "Laterite (लेटेराइट)", value: "laterite" },
                { label: "Arid / Sandy (शुष्क / रेतीली)", value: "arid" },
                { label: "Saline (क्षारीय)", value: "saline" },
                { label: "Other", value: "other" },
              ]}
            />
          </div>
          <Select
            label={t("profile.irrigation_source")}
            value={irrigationSource}
            onChange={(e) => setIrrigationSource(e.target.value)}
            options={[
              { label: "Borewell / Tube well", value: "borewell" },
              { label: "Canal (नहर)", value: "canal" },
              { label: "Rainfed (वर्षा आधारित)", value: "rainfed" },
              { label: "Drip Irrigation", value: "drip" },
              { label: "Sprinkler", value: "sprinkler" },
              { label: "Tank / Pond", value: "tank" },
            ]}
          />
          <Input
            label={t("profile.primary_crops")}
            helperText="Comma separated list (e.g. Wheat, Paddy, Mustard)"
            value={primaryCropsStr}
            onChange={(e) => setPrimaryCropsStr(e.target.value)}
            required
          />

          <div className="flex space-x-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setStep(1)}
              className="w-1/3"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>

            <Button type="submit" loading={loading} className="w-2/3">
              <UserPlus className="w-4 h-4 mr-2" />
              {t("auth.register_btn")}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

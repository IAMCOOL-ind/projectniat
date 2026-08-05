import React, { useState } from "react";
import { useMarketPrices } from "../hooks/useMarketPrices.js";
import { useLanguage } from "../i18n/LanguageContext.js";
import { PriceLookupForm } from "../components/market/PriceLookupForm.js";
import { PriceTrendChart } from "../components/market/PriceTrendChart.js";
import { TrendCommentaryCard } from "../components/market/TrendCommentaryCard.js";
import { Spinner } from "../components/ui/Spinner.js";
import { TrendingUp } from "lucide-react";

export const MarketPricesPage: React.FC = () => {
  const { t } = useLanguage();
  const [cropName, setCropName] = useState<string>("Wheat");
  const [mandiName, setMandiName] = useState<string>("");

  const { data, isLoading } = useMarketPrices(cropName, mandiName);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm mb-1">
          <TrendingUp className="w-5 h-5" />
          <span>{t("market.title")}</span>
        </div>
        <h1 className="text-xl font-extrabold text-slate-100">{t("market.subtitle")}</h1>
      </div>

      <PriceLookupForm
        cropName={cropName}
        mandiName={mandiName}
        onCropChange={setCropName}
        onMandiChange={setMandiName}
      />

      {isLoading ? (
        <Spinner size="lg" />
      ) : (
        <div className="space-y-6">
          {data?.ai_trend && <TrendCommentaryCard aiTrend={data.ai_trend} />}
          {data?.prices && <PriceTrendChart prices={data.prices} />}
        </div>
      )}
    </div>
  );
};

import React, { useState } from "react";
import { useMarketPrices, MarketPriceRecord } from "../../hooks/useMarketPrices.js";
import { useLanguage } from "../../i18n/LanguageContext.js";
import { Card } from "../ui/Card.js";
import { Button } from "../ui/Button.js";
import { Input } from "../ui/Input.js";
import { Plus, Edit2, Check, X } from "lucide-react";

export const MarketPriceAdminTable: React.FC = () => {
  const { data, createPrice, updatePrice, isSubmitting } = useMarketPrices();
  const { t } = useLanguage();

  const [showAddModal, setShowAddModal] = useState(false);
  const [cropName, setCropName] = useState("Wheat");
  const [mandiName, setMandiName] = useState("Karnal Mandi");
  const [state, setState] = useState("Haryana");
  const [pricePerQuintal, setPricePerQuintal] = useState<number>(2300);
  const [recordedDate, setRecordedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [error, setError] = useState<string | null>(null);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropName || !mandiName || !state || !pricePerQuintal || !recordedDate) {
      setError("Please fill in all fields.");
      return;
    }

    setError(null);
    try {
      await createPrice({
        crop_name: cropName,
        mandi_name: mandiName,
        state,
        price_per_quintal: Number(pricePerQuintal),
        recorded_date: recordedDate,
      });
      setShowAddModal(false);
    } catch (err: any) {
      setError(err.message || "Failed to add price record");
    }
  };

  const prices = data?.prices || [];

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100">{t("admin.title")}</h2>
          <p className="text-xs text-slate-400">{t("admin.subtitle")}</p>
        </div>
        <Button onClick={() => setShowAddModal(!showAddModal)}>
          <Plus className="w-4 h-4 mr-1.5" />
          {t("admin.add_price")}
        </Button>
      </div>

      {showAddModal && (
        <Card className="border-agri-500/40 bg-slate-900/90 mb-4">
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <h3 className="text-sm font-bold text-agri-400 uppercase tracking-wider">
              New Mandi Price Record
            </h3>

            {error && (
              <div className="p-3 bg-red-950/80 border border-red-500/50 rounded-lg text-xs text-red-300 font-medium">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label={t("advisory.crop_name")}
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                required
              />
              <Input
                label="Mandi Name"
                value={mandiName}
                onChange={(e) => setMandiName(e.target.value)}
                required
              />
              <Input
                label={t("admin.state")}
                value={state}
                onChange={(e) => setState(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label={t("admin.price_per_quintal")}
                type="number"
                step="0.01"
                value={pricePerQuintal}
                onChange={(e) => setPricePerQuintal(Number(e.target.value))}
                required
              />
              <Input
                label={t("admin.recorded_date")}
                type="date"
                value={recordedDate}
                onChange={(e) => setRecordedDate(e.target.value)}
                required
              />
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>
                Save Price Entry
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Table of market prices */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 glass-card">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="bg-slate-900/90 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <th className="py-3 px-4">Crop</th>
              <th className="py-3 px-4">Mandi & State</th>
              <th className="py-3 px-4">Price (₹/qtl)</th>
              <th className="py-3 px-4">Recorded Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-xs">
            {prices.map((p) => (
              <tr key={p.id} className="hover:bg-slate-900/50">
                <td className="py-3 px-4 font-semibold text-slate-100">{p.crop_name}</td>
                <td className="py-3 px-4 text-slate-300">
                  {p.mandi_name}, {p.state}
                </td>
                <td className="py-3 px-4 font-bold text-amber-400">
                  ₹{p.price_per_quintal.toLocaleString()}
                </td>
                <td className="py-3 px-4 text-slate-400">{p.recorded_date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

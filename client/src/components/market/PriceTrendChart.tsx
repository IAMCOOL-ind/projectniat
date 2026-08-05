import React from "react";
import { MarketPriceRecord } from "../../hooks/useMarketPrices.js";
import { Card } from "../ui/Card.js";
import { IndianRupee, TrendingUp, Calendar, MapPin } from "lucide-react";

interface PriceTrendChartProps {
  prices: MarketPriceRecord[];
}

export const PriceTrendChart: React.FC<PriceTrendChartProps> = ({ prices }) => {
  if (!prices || prices.length === 0) return null;

  const latest = prices[0];

  return (
    <div className="space-y-4">
      {/* Latest Price Highlight Hero Card */}
      {latest && (
        <Card className="border-amber-500/40 bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Latest Mandi Reference Price
              </span>
              <h2 className="text-2xl font-bold text-slate-100 mt-0.5">{latest.crop_name}</h2>
              <p className="text-xs text-slate-400 flex items-center mt-1">
                <MapPin className="w-3.5 h-3.5 mr-1 text-slate-500" />
                {latest.mandi_name}, {latest.state}
              </p>
            </div>

            <div className="text-left sm:text-right bg-slate-900/90 p-4 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Market Rate</span>
              <p className="text-3xl font-extrabold text-amber-400 flex items-center">
                <IndianRupee className="w-6 h-6 mr-0.5" />
                {latest.price_per_quintal.toLocaleString()}
                <span className="text-xs text-slate-400 font-normal ml-1.5">/ quintal</span>
              </p>
              <span className="text-[10px] text-slate-400 block mt-1">
                Date: {latest.recorded_date}
              </span>
            </div>
          </div>
        </Card>
      )}

      {/* Historical price list */}
      <Card>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Price Recording History
        </h3>
        <div className="divide-y divide-slate-800">
          {prices.map((p) => (
            <div key={p.id} className="py-3 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-3">
                <Calendar className="w-4 h-4 text-slate-500" />
                <div>
                  <p className="font-semibold text-slate-200">{p.crop_name} - {p.mandi_name}</p>
                  <p className="text-[10px] text-slate-400">{p.recorded_date}</p>
                </div>
              </div>

              <div className="font-bold text-slate-100 text-sm flex items-center">
                ₹{p.price_per_quintal.toLocaleString()}
                <span className="text-[10px] text-slate-400 font-normal ml-1">/ qtl</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

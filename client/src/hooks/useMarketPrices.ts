import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "../lib/apiClient.js";

export interface MarketPriceRecord {
  id: string;
  crop_name: string;
  mandi_name: string;
  state: string;
  price_per_quintal: number;
  recorded_date: string;
}

export interface MarketPriceData {
  prices: MarketPriceRecord[];
  latest_price?: MarketPriceRecord;
  ai_trend: {
    trend_summary: string;
    trend_direction: "rising" | "falling" | "stable" | "insufficient_data";
  };
}

export function useMarketPrices(cropName?: string, mandiName?: string) {
  const queryClient = useQueryClient();

  const query = useQuery<MarketPriceData>({
    queryKey: ["market-prices", cropName, mandiName],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (cropName) params.append("crop_name", cropName);
      if (mandiName) params.append("mandi_name", mandiName);

      const res = await apiRequest(`/market-prices?${params.toString()}`);
      if (!res.success) throw new Error(res.error || "Failed to fetch market prices");
      return res.data;
    },
  });

  const createPriceMutation = useMutation({
    mutationFn: async (payload: Omit<MarketPriceRecord, "id">) => {
      const res = await apiRequest("/admin/market-prices", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!res.success) throw new Error(res.error || "Failed to insert market price");
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["market-prices"] });
    },
  });

  const updatePriceMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<MarketPriceRecord> }) => {
      const res = await apiRequest(`/admin/market-prices/${id}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      });
      if (!res.success) throw new Error(res.error || "Failed to update market price");
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["market-prices"] });
    },
  });

  return {
    ...query,
    createPrice: createPriceMutation.mutateAsync,
    updatePrice: updatePriceMutation.mutateAsync,
    isSubmitting: createPriceMutation.isPending || updatePriceMutation.isPending,
  };
}

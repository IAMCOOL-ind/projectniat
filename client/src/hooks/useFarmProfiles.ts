import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "../lib/apiClient.js";

export interface FarmProfile {
  id: string;
  user_id: string;
  farm_name: string;
  address_text: string;
  latitude: number;
  longitude: number;
  land_size_acres: number;
  soil_type: string;
  irrigation_source: string;
  primary_crops: string[];
  created_at: string;
  updated_at: string;
}

export function useFarmProfiles() {
  const queryClient = useQueryClient();

  const { data: farms = [], isLoading, error, refetch } = useQuery<FarmProfile[]>({
    queryKey: ["farms"],
    queryFn: async () => {
      const res = await apiRequest("/farms");
      if (res.success && Array.isArray(res.data)) {
        return res.data;
      }
      return [];
    },
  });

  const createFarmMutation = useMutation({
    mutationFn: async (newFarm: Omit<FarmProfile, "id" | "user_id" | "created_at" | "updated_at">) => {
      const res = await apiRequest("/farms", {
        method: "POST",
        body: JSON.stringify(newFarm),
      });
      if (!res.success) throw new Error(res.error || "Failed to create farm profile");
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["farms"] });
    },
  });

  const updateFarmMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<FarmProfile> }) => {
      const res = await apiRequest(`/farms/${id}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      });
      if (!res.success) throw new Error(res.error || "Failed to update farm profile");
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["farms"] });
    },
  });

  const deleteFarmMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest(`/farms/${id}`, { method: "DELETE" });
      if (!res.success) throw new Error(res.error || "Failed to delete farm profile");
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["farms"] });
    },
  });

  return {
    farms,
    isLoading,
    error,
    refetch,
    createFarm: createFarmMutation.mutateAsync,
    updateFarm: updateFarmMutation.mutateAsync,
    deleteFarm: deleteFarmMutation.mutateAsync,
    isCreating: createFarmMutation.isPending,
  };
}

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "../lib/apiClient.js";

export interface AdvisoryReport {
  id: string;
  user_id: string;
  farm_profile_id: string;
  advisory_type: "structured" | "diagnosis" | "weather" | "market";
  crop_name: string;
  growth_stage?: string;
  concern_category?: string;
  farmer_input_text?: string;
  image_url?: string;
  ai_summary: string;
  ai_confidence: "low" | "medium" | "high";
  ai_recommended_actions: Array<{
    title: string;
    detail: string;
    priority: "immediate" | "this_week" | "monitor";
  }>;
  ai_safety_warnings: string[];
  follow_up_days?: number;
  raw_ai_response: any;
  created_at: string;
}

export interface AdvisoryFilters {
  crop_name?: string;
  advisory_type?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}

export function useAdvisories(filters: AdvisoryFilters = {}) {
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery<{
    advisories: AdvisoryReport[];
    meta: { total: number; page: number; limit: number };
  }>({
    queryKey: ["advisories", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.crop_name) params.append("crop_name", filters.crop_name);
      if (filters.advisory_type) params.append("advisory_type", filters.advisory_type);
      if (filters.date_from) params.append("date_from", filters.date_from);
      if (filters.date_to) params.append("date_to", filters.date_to);
      if (filters.page) params.append("page", String(filters.page));
      if (filters.limit) params.append("limit", String(filters.limit));

      const res = await apiRequest(`/advisories?${params.toString()}`);
      if (res.success) {
        return {
          advisories: res.data || [],
          meta: res.meta || { total: 0, page: 1, limit: 20 },
        };
      }
      return { advisories: [], meta: { total: 0, page: 1, limit: 20 } };
    },
  });

  const submitStructuredAdvisory = useMutation({
    mutationFn: async (payload: {
      farm_profile_id: string;
      crop_name: string;
      growth_stage: string;
      concern_category: string;
      description: string;
      land_size_affected_acres?: number;
    }) => {
      const res = await apiRequest("/advisories/structured", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!res.success) throw new Error(res.error || "Failed to submit advisory request");
      return res.data as AdvisoryReport;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["advisories"] });
    },
  });

  const submitPhotoDiagnosis = useMutation({
    mutationFn: async ({
      farm_profile_id,
      crop_name,
      additional_notes,
      imageFile,
    }: {
      farm_profile_id: string;
      crop_name: string;
      additional_notes?: string;
      imageFile: File;
    }) => {
      const formData = new FormData();
      formData.append("farm_profile_id", farm_profile_id);
      formData.append("crop_name", crop_name);
      if (additional_notes) formData.append("additional_notes", additional_notes);
      formData.append("image", imageFile);

      const res = await apiRequest("/advisories/diagnose", {
        method: "POST",
        body: formData,
      });

      if (!res.success) throw new Error(res.error || "Failed to analyze photo");
      return res.data as AdvisoryReport;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["advisories"] });
    },
  });

  return {
    advisories: data?.advisories || [],
    meta: data?.meta || { total: 0, page: 1, limit: 20 },
    isLoading,
    error,
    refetch,
    submitStructuredAdvisory: submitStructuredAdvisory.mutateAsync,
    submitPhotoDiagnosis: submitPhotoDiagnosis.mutateAsync,
    isSubmitting: submitStructuredAdvisory.isPending || submitPhotoDiagnosis.isPending,
  };
}

export function useAdvisoryDetail(id?: string) {
  return useQuery<AdvisoryReport>({
    queryKey: ["advisory", id],
    queryFn: async () => {
      if (!id) throw new Error("Missing advisory ID");
      const res = await apiRequest(`/advisories/${id}`);
      if (!res.success) throw new Error(res.error || "Failed to load advisory detail");
      return res.data;
    },
    enabled: Boolean(id),
  });
}

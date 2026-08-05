import { z } from "zod";

export const growthStageEnum = z.enum([
  "land_preparation",
  "sowing",
  "germination",
  "vegetative",
  "flowering",
  "fruiting_grain_filling",
  "maturity_harvest",
  "post_harvest",
]);

export const concernCategoryEnum = z.enum([
  "pest_infestation",
  "disease_symptoms",
  "nutrient_deficiency",
  "soil_health",
  "irrigation_water_management",
  "sowing_planting_timing",
  "weed_management",
  "post_harvest_storage",
  "general_crop_guidance",
]);

export const structuredAdvisoryRequestSchema = z.object({
  farm_profile_id: z.string().uuid(),
  crop_name: z.string().min(2).max(100),
  growth_stage: growthStageEnum,
  concern_category: concernCategoryEnum,
  description: z.string().min(20).max(1000),
  land_size_affected_acres: z.number().positive().optional(),
});

export const diagnosisRequestSchema = z.object({
  farm_profile_id: z.string().uuid(),
  crop_name: z.string().min(2).max(100),
  additional_notes: z.string().max(500).optional(),
});

export const recommendedActionSchema = z.object({
  title: z.string().min(1),
  detail: z.string().min(1),
  priority: z.enum(["immediate", "this_week", "monitor"]),
});

// Validates the parsed JSON returned by Gemini before persistence
export const aiStructuredAdvisoryResponseSchema = z.object({
  summary: z.string().min(1),
  confidence: z.enum(["low", "medium", "high"]),
  likely_causes: z.array(z.string()),
  recommended_actions: z.array(recommendedActionSchema).min(1),
  safety_warnings: z.array(z.string()),
  follow_up_days: z.number().int().positive(),
  consult_extension_officer: z.boolean(),
});

export const aiDiagnosisResponseSchema = aiStructuredAdvisoryResponseSchema.extend({
  diagnosis: z.string().min(1),
});

export const aiWeatherGuidanceResponseSchema = z.object({
  guidance_note: z.string().min(1),
  irrigation_recommendation: z.string().min(1),
  spray_window_warning: z.string().nullable(),
});

export const aiMarketTrendResponseSchema = z.object({
  trend_summary: z.string().min(1),
  trend_direction: z.enum(["rising", "falling", "stable", "insufficient_data"]),
});

// Farm profile schema
export const farmProfileSchema = z.object({
  farm_name: z.string().min(1).max(100).default("My Farm"),
  address_text: z.string().min(5).max(300),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  land_size_acres: z.number().positive(),
  soil_type: z.enum([
    "alluvial", "black", "red", "laterite", "arid", "saline", "peaty", "forest", "other",
  ]),
  irrigation_source: z.enum([
    "canal", "borewell", "tank", "rainfed", "drip", "sprinkler", "other",
  ]),
  primary_crops: z.array(z.string().min(1)).min(1).max(20),
});

// User profile update schema
export const profileUpdateSchema = z.object({
  full_name: z.string().min(2).max(100).optional(),
  phone: z.string().optional(),
  preferred_language: z.enum(["en", "hi"]).optional(),
});

// Market price (admin)
export const marketPriceSchema = z.object({
  crop_name: z.string().min(1).max(100),
  mandi_name: z.string().min(1).max(150),
  state: z.string().min(1).max(100),
  price_per_quintal: z.number().positive(),
  recorded_date: z.string(),
});

export type StructuredAdvisoryRequest = z.infer<typeof structuredAdvisoryRequestSchema>;
export type DiagnosisRequest = z.infer<typeof diagnosisRequestSchema>;
export type AIStructuredAdvisoryResponse = z.infer<typeof aiStructuredAdvisoryResponseSchema>;
export type AIDiagnosisResponse = z.infer<typeof aiDiagnosisResponseSchema>;
export type AIWeatherGuidanceResponse = z.infer<typeof aiWeatherGuidanceResponseSchema>;
export type AIMarketTrendResponse = z.infer<typeof aiMarketTrendResponseSchema>;
export type FarmProfileInput = z.infer<typeof farmProfileSchema>;
export type MarketPriceInput = z.infer<typeof marketPriceSchema>;

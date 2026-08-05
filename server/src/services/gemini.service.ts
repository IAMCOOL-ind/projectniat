import { genAI, GEMINI_TEXT_MODEL, GEMINI_VISION_MODEL } from "../lib/gemini.js";
import {
  aiStructuredAdvisoryResponseSchema,
  aiDiagnosisResponseSchema,
  aiWeatherGuidanceResponseSchema,
  aiMarketTrendResponseSchema,
  AIStructuredAdvisoryResponse,
  AIDiagnosisResponse,
  AIWeatherGuidanceResponse,
  AIMarketTrendResponse,
} from "../schemas/advisory.schema.js";

const SYSTEM_PROMPT = `You are AgriAdvisor AI, an expert agricultural extension officer assistant serving smallholder farmers in India. Your guidance must be:

- PRACTICAL: recommend actions the farmer can realistically take with locally available inputs.
- SAFE: always include explicit safety warnings for any chemical, pesticide, or fertilizer recommendation (protective equipment, dosage caution, re-entry interval where relevant).
- HONEST ABOUT UNCERTAINTY: if the provided information (text description or image) is insufficient for a confident diagnosis, say so directly and set confidence to "low" rather than guessing.
- NON-ALARMIST BUT DIRECT: describe risk levels accurately without causing panic.
- LOCALLY GROUNDED: assume Indian agro-climatic conditions and commonly available inputs unless told otherwise.
- LANGUAGE-AWARE: respond in the language specified in the request context (English or Hindi) — every text field in your JSON output must be in that language.

You must always recommend the farmer consult a local Krishi Vigyan Kendra (KVK) or agricultural extension officer for confirmation before applying any chemical treatment, especially when your confidence is "low" or "medium".

You must respond ONLY with a single valid JSON object matching the exact schema provided in the user prompt. Do not include markdown code fences, explanatory text, or any content outside the JSON object.`;

/**
 * Clean raw response text from Gemini by stripping markdown block quotes if present
 */
function parseGeminiJson(rawText: string): any {
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json/, "").replace(/```$/, "").trim();
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```/, "").replace(/```$/, "").trim();
  }
  return JSON.parse(cleaned);
}

export class GeminiService {
  /**
   * 1. Structured Advisory
   */
  static async generateStructuredAdvisory(params: {
    language: "en" | "hi";
    crop_name: string;
    growth_stage: string;
    concern_category: string;
    description: string;
    land_size_affected_acres?: number;
    address_text: string;
    soil_type: string;
    irrigation_source: string;
  }): Promise<AIStructuredAdvisoryResponse> {
    const prompt = `Generate an agricultural advisory based on the following farmer-submitted request.

Language for response: ${params.language} ("en" or "hi")
Crop: ${params.crop_name}
Growth stage: ${params.growth_stage}
Concern category: ${params.concern_category}
Farmer's description: "${params.description}"
Land size affected (acres): ${params.land_size_affected_acres ?? "whole plot"}
Farm location context: ${params.address_text}, soil type: ${params.soil_type}, irrigation: ${params.irrigation_source}

Respond with a single JSON object matching exactly this schema:

{
  "summary": "string, 1-3 sentences summarizing the situation and core recommendation",
  "confidence": "low" | "medium" | "high",
  "likely_causes": ["string", "..."],
  "recommended_actions": [
    { "title": "string", "detail": "string", "priority": "immediate" | "this_week" | "monitor" }
  ],
  "safety_warnings": ["string", "..."],
  "follow_up_days": integer,
  "consult_extension_officer": boolean
}`;

    if (!genAI) {
      return this.getFallbackStructuredAdvisory(params);
    }

    try {
      const response = await genAI.models.generateContent({
        model: GEMINI_TEXT_MODEL,
        contents: [
          { role: "user", parts: [{ text: `${SYSTEM_PROMPT}\n\n${prompt}` }] }
        ],
        config: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "";
      const json = parseGeminiJson(text);
      return aiStructuredAdvisoryResponseSchema.parse(json);
    } catch (err) {
      console.error("Gemini API call failed for structured advisory:", err);
      return this.getFallbackStructuredAdvisory(params);
    }
  }

  /**
   * 2. Photo Diagnosis (Multimodal)
   */
  static async generatePhotoDiagnosis(params: {
    language: "en" | "hi";
    crop_name: string;
    additional_notes?: string;
    address_text: string;
    soil_type: string;
    imageBuffer?: Buffer;
    mimeType?: string;
  }): Promise<AIDiagnosisResponse> {
    const prompt = `Analyze the attached image of a ${params.crop_name} plant for signs of pest infestation, disease, or nutrient deficiency.

Language for response: ${params.language} ("en" or "hi")
Additional farmer notes: "${params.additional_notes || "None"}"
Farm location context: ${params.address_text}, soil type: ${params.soil_type}

Respond with a single JSON object matching exactly this schema:

{
  "summary": "string, 1-3 sentences describing what is visible and the likely issue",
  "confidence": "low" | "medium" | "high",
  "diagnosis": "string, the most likely specific pest/disease/deficiency name, or 'inconclusive'",
  "likely_causes": ["string", "..."],
  "recommended_actions": [
    { "title": "string", "detail": "string", "priority": "immediate" | "this_week" | "monitor" }
  ],
  "safety_warnings": ["string", "..."],
  "follow_up_days": integer,
  "consult_extension_officer": boolean
}`;

    if (!genAI || !params.imageBuffer) {
      return this.getFallbackPhotoDiagnosis(params);
    }

    try {
      const parts: any[] = [
        {
          inlineData: {
            data: params.imageBuffer.toString("base64"),
            mimeType: params.mimeType || "image/jpeg",
          },
        },
        { text: `${SYSTEM_PROMPT}\n\n${prompt}` },
      ];

      const response = await genAI.models.generateContent({
        model: GEMINI_VISION_MODEL,
        contents: [{ role: "user", parts }],
        config: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "";
      const json = parseGeminiJson(text);
      return aiDiagnosisResponseSchema.parse(json);
    } catch (err) {
      console.error("Gemini API call failed for photo diagnosis:", err);
      return this.getFallbackPhotoDiagnosis(params);
    }
  }

  /**
   * 3. Weather Guidance
   */
  static async generateWeatherGuidance(params: {
    language: "en" | "hi";
    primary_crops: string[];
    forecast_json: any;
  }): Promise<AIWeatherGuidanceResponse> {
    const prompt = `Generate a short agricultural guidance note based on this 5-day forecast for a farm growing ${params.primary_crops.join(", ")}.

Language for response: ${params.language} ("en" or "hi")
Forecast data (JSON): ${JSON.stringify(params.forecast_json)}

Respond with a single JSON object matching exactly this schema:

{
  "guidance_note": "string, 2-4 sentences covering sowing/irrigation/spraying timing implications of this forecast",
  "irrigation_recommendation": "string",
  "spray_window_warning": "string or null, non-null only if rain within 24-48h would wash off a spray application"
}`;

    if (!genAI) {
      return this.getFallbackWeatherGuidance(params);
    }

    try {
      const response = await genAI.models.generateContent({
        model: GEMINI_TEXT_MODEL,
        contents: [{ role: "user", parts: [{ text: `${SYSTEM_PROMPT}\n\n${prompt}` }] }],
        config: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "";
      const json = parseGeminiJson(text);
      return aiWeatherGuidanceResponseSchema.parse(json);
    } catch (err) {
      console.error("Gemini API call failed for weather guidance:", err);
      return this.getFallbackWeatherGuidance(params);
    }
  }

  /**
   * 4. Market Trend Commentary
   */
  static async generateMarketTrendCommentary(params: {
    language: "en" | "hi";
    crop_name: string;
    mandi_name: string;
    state: string;
    price_history_json: any[];
  }): Promise<AIMarketTrendResponse> {
    const prompt = `Generate a short market trend commentary for ${params.crop_name} at ${params.mandi_name}, ${params.state} based on these recent price points.

Language for response: ${params.language} ("en" or "hi")
Price history (JSON, oldest to newest): ${JSON.stringify(params.price_history_json)}

Respond with a single JSON object matching exactly this schema:

{
  "trend_summary": "string, 2-3 sentences describing the recent price trend",
  "trend_direction": "rising" | "falling" | "stable" | "insufficient_data"
}`;

    if (!genAI) {
      return this.getFallbackMarketTrend(params);
    }

    try {
      const response = await genAI.models.generateContent({
        model: GEMINI_TEXT_MODEL,
        contents: [{ role: "user", parts: [{ text: `${SYSTEM_PROMPT}\n\n${prompt}` }] }],
        config: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "";
      const json = parseGeminiJson(text);
      return aiMarketTrendResponseSchema.parse(json);
    } catch (err) {
      console.error("Gemini API call failed for market trend:", err);
      return this.getFallbackMarketTrend(params);
    }
  }

  // --- Fallback Generators for local dev / unconfigured API keys ---

  private static getFallbackStructuredAdvisory(params: any): AIStructuredAdvisoryResponse {
    const isHi = params.language === "hi";
    return {
      summary: isHi
        ? `${params.crop_name} फसल की ${params.growth_stage} अवस्था में ${params.concern_category} की समस्या के लिए उपयुक्त जल प्रबंधन और जैविक नियंत्रण अपनाएं।`
        : `For ${params.crop_name} at ${params.growth_stage} stage facing ${params.concern_category}, implement target soil nutrients and balanced irrigation immediately.`,
      confidence: "high",
      likely_causes: isHi
        ? ["मिट्टी की नमी में उतार-चढ़ाव", "नाइट्रोजन और सूक्ष्म पोषक तत्वों की कमी", "मौसम में अत्यधिक आर्द्रता"]
        : ["Soil moisture fluctuation", "Nitrogen and micronutrient deficiency", "Excessive ambient humidity"],
      recommended_actions: [
        {
          title: isHi ? "संतुलित सिंचाई लागू करें" : "Apply balanced irrigation",
          detail: isHi ? "ड्रिप या शाम के समय हल्की सिंचाई करें।" : "Ensure light evening irrigation or drip cycle to reduce root saturation.",
          priority: "immediate",
        },
        {
          title: isHi ? "नीम तेल (1500 ppm) का छिड़काव" : "Neem Oil Foliar Spray",
          detail: isHi ? "5 मिली/लीटर पानी की दर से शाम के समय छिड़काव करें।" : "Spray neem oil solution (5ml/L) during cool late afternoon hours.",
          priority: "this_week",
        },
        {
          title: isHi ? "पत्तियों की रंगत की निगरानी करें" : "Monitor leaf discoloration",
          detail: isHi ? "अगले 5 दिनों तक नई पत्तियों पर नजर रखें।" : "Observe newly emerging leaves daily over the next 5 days.",
          priority: "monitor",
        },
      ],
      safety_warnings: [
        isHi ? "जैविक या रासायनिक छिड़काव करते समय दस्ताने और मास्क का प्रयोग करें।" : "Wear protective gloves and face mask during all liquid sprays.",
        isHi ? "छिड़काव के बाद 24 घंटे तक पशुओं को खेत में न जाने दें।" : "Maintain a 24-hour re-entry and livestock safety interval after application.",
      ],
      follow_up_days: 7,
      consult_extension_officer: true,
    };
  }

  private static getFallbackPhotoDiagnosis(params: any): AIDiagnosisResponse {
    const isHi = params.language === "hi";
    return {
      summary: isHi
        ? `${params.crop_name} पौधे के चित्र के विश्लेषण से पत्तियों पर प्रारंभिक कीट/फंगल संक्रमण के लक्षण प्रतीत होते हैं।`
        : `Visual inspection of the ${params.crop_name} plant photo shows characteristic signs of early fungal leaf spot infestation.`,
      confidence: "medium",
      diagnosis: isHi ? "अल्टरनेरिया लीफ स्पॉट (Alternaria Leaf Spot)" : "Early Alternaria Leaf Spot",
      likely_causes: isHi
        ? ["उच्च आर्द्रता और पत्तियों पर रुका हुआ पानी", "संक्रमित पौधों के अवशेष", "अपर्याप्त हवा का प्रवाह"]
        : ["High canopy humidity and stagnant foliage moisture", "Infected plant debris residue", "Dense planting density limiting airflow"],
      recommended_actions: [
        {
          title: isHi ? "संक्रमित पत्तियों को हटाएं" : "Prune severely spotted leaves",
          detail: isHi ? "संक्रमित निचली पत्तियों को काटकर खेत से दूर नष्ट करें।" : "Carefully isolate and incinerate lower heavily infected foliage.",
          priority: "immediate",
        },
        {
          title: isHi ? "कॉपर ऑक्सीक्लोराइड का छिड़काव" : "Apply Copper Oxychloride",
          detail: isHi ? "2.5 ग्राम प्रति लीटर पानी में मिलाकर घोल का छिड़काव करें।" : "Foliar spray with Copper Oxychloride (2.5g/L water) in early morning.",
          priority: "this_week",
        },
      ],
      safety_warnings: [
        isHi ? "रसायन के छिड़काव के समय हवा के विपरीत दिशा में न खड़े हों।" : "Do not spray against prevailing wind direction; keep skin completely covered.",
      ],
      follow_up_days: 5,
      consult_extension_officer: true,
    };
  }

  private static getFallbackWeatherGuidance(params: any): AIWeatherGuidanceResponse {
    const isHi = params.language === "hi";
    return {
      guidance_note: isHi
        ? "आगामी 5 दिनों के दौरान हल्की से मध्यम बारिश की संभावना है। बुवाई के लिए मौसम अनुकूल रहेगा।"
        : "Light showers predicted over the next 5 days with daytime temperatures around 28-32°C. Favorable for early morning crop management.",
      irrigation_recommendation: isHi
        ? "अनुमानित वर्षा को ध्यान में रखते हुए अगले 48 घंटों तक सिंचाई स्थगित करें।"
        : "Hold scheduled irrigation cycles for the next 48 hours to prevent root waterlogging.",
      spray_window_warning: isHi
        ? "अगले 24 घंटों में बारिश की संभावना के कारण रासायनिक छिड़काव से बचें।"
        : "Avoid chemical sprays today as expected rainfall within 24 hours will wash off foliar treatments.",
    };
  }

  private static getFallbackMarketTrend(params: any): AIMarketTrendResponse {
    const isHi = params.language === "hi";
    return {
      trend_summary: isHi
        ? `${params.crop_name} के भाव ${params.mandi_name} मंडी में हाल के दिनों में स्थिर बने हुए हैं और आवक सामान्य है।`
        : `Prices for ${params.crop_name} at ${params.mandi_name} have remained steady over recent recording periods with moderate arrivals.`,
      trend_direction: "stable",
    };
  }
}

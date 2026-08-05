import { Router, Response } from "express";
import { requireAuth, AuthenticatedRequest } from "../middleware/requireAuth.js";
import { supabaseAdmin } from "../lib/supabaseAdmin.js";
import { GeminiService } from "../services/gemini.service.js";

const router = Router();

// Seed/mock prices fallback list for instant usability
const DEFAULT_MARKET_PRICES = [
  {
    id: "mp-001",
    crop_name: "Wheat",
    mandi_name: "Karnal Mandi",
    state: "Haryana",
    price_per_quintal: 2275.00,
    recorded_date: "2026-08-04",
  },
  {
    id: "mp-002",
    crop_name: "Wheat",
    mandi_name: "Karnal Mandi",
    state: "Haryana",
    price_per_quintal: 2260.00,
    recorded_date: "2026-08-01",
  },
  {
    id: "mp-003",
    crop_name: "Wheat",
    mandi_name: "Karnal Mandi",
    state: "Haryana",
    price_per_quintal: 2240.00,
    recorded_date: "2026-07-28",
  },
  {
    id: "mp-004",
    crop_name: "Rice (Paddy)",
    mandi_name: "Khanna Mandi",
    state: "Punjab",
    price_per_quintal: 2183.00,
    recorded_date: "2026-08-04",
  },
  {
    id: "mp-005",
    crop_name: "Mustard",
    mandi_name: "Alwar Mandi",
    state: "Rajasthan",
    price_per_quintal: 5650.00,
    recorded_date: "2026-08-04",
  },
  {
    id: "mp-006",
    crop_name: "Cotton",
    mandi_name: "Rajkot Mandi",
    state: "Gujarat",
    price_per_quintal: 7120.00,
    recorded_date: "2026-08-04",
  },
];

/**
 * GET /api/market-prices
 * Query prices by crop_name + mandi_name + AI trend commentary
 */
router.get("/", requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { crop_name, mandi_name } = req.query;
  const language = req.user!.preferred_language || "en";

  try {
    let query = supabaseAdmin
      .from("market_prices")
      .select("*")
      .order("recorded_date", { ascending: false });

    if (crop_name) {
      query = query.ilike("crop_name", `%${crop_name}%`);
    }
    if (mandi_name) {
      query = query.ilike("mandi_name", `%${mandi_name}%`);
    }

    const { data: dbPrices } = await query.limit(20);

    let priceList = dbPrices && dbPrices.length > 0 ? dbPrices : DEFAULT_MARKET_PRICES;

    if (crop_name) {
      const filtered = priceList.filter(p => p.crop_name.toLowerCase().includes((crop_name as string).toLowerCase()));
      if (filtered.length > 0) {
        priceList = filtered;
      }
    }

    const latestPrice = priceList[0];
    const crop = latestPrice ? latestPrice.crop_name : (crop_name as string || "Wheat");
    const mandi = latestPrice ? latestPrice.mandi_name : (mandi_name as string || "Local Mandi");
    const state = latestPrice ? latestPrice.state : "India";

    // Generate AI trend commentary based on price history
    const aiTrend = await GeminiService.generateMarketTrendCommentary({
      language,
      crop_name: crop,
      mandi_name: mandi,
      state,
      price_history_json: priceList.slice(0, 5),
    });

    res.json({
      success: true,
      data: {
        prices: priceList,
        latest_price: latestPrice,
        ai_trend: aiTrend,
      },
    });
  } catch (err: any) {
    console.error("Market price lookup error:", err);
    res.status(500).json({ success: false, error: err.message || "Failed to query market prices" });
  }
});

export default router;

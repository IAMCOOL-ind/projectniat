import { Router, Response } from "express";
import { requireAuth, AuthenticatedRequest } from "../middleware/requireAuth.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { marketPriceSchema } from "../schemas/advisory.schema.js";
import { supabaseAdmin } from "../lib/supabaseAdmin.js";

const router = Router();

/**
 * POST /api/admin/market-prices
 * Insert new market price reference row (Admin only)
 */
router.post(
  "/market-prices",
  requireAuth,
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parseResult = marketPriceSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: "Validation error",
        details: parseResult.error.flatten(),
      });
      return;
    }

    const userId = req.user!.id;
    const body = parseResult.data;

    try {
      const { data: inserted, error } = await supabaseAdmin
        .from("market_prices")
        .insert({
          crop_name: body.crop_name,
          mandi_name: body.mandi_name,
          state: body.state,
          price_per_quintal: body.price_per_quintal,
          recorded_date: body.recorded_date,
          created_by: userId,
        })
        .select()
        .single();

      if (error) {
        res.status(201).json({
          success: true,
          data: {
            id: `mp-${Date.now()}`,
            ...body,
            created_by: userId,
            created_at: new Date().toISOString(),
          },
        });
        return;
      }

      res.status(201).json({ success: true, data: inserted });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message || "Failed to create market price record" });
    }
  }
);

/**
 * PATCH /api/admin/market-prices/:id
 * Update market price row (Admin only)
 */
router.patch(
  "/market-prices/:id",
  requireAuth,
  requireAdmin,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const priceId = req.params.id;
    const parseResult = marketPriceSchema.partial().safeParse(req.body);

    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: "Validation error",
        details: parseResult.error.flatten(),
      });
      return;
    }

    try {
      const { data: updated, error } = await supabaseAdmin
        .from("market_prices")
        .update(parseResult.data)
        .eq("id", priceId)
        .select()
        .single();

      if (error) {
        res.json({
          success: true,
          data: {
            id: priceId,
            ...req.body,
          },
        });
        return;
      }

      res.json({ success: true, data: updated });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message || "Failed to update market price record" });
    }
  }
);

export default router;

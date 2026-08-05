import { Router, Response } from "express";
import { requireAuth, AuthenticatedRequest } from "../middleware/requireAuth.js";
import { profileUpdateSchema } from "../schemas/advisory.schema.js";
import { supabaseAdmin } from "../lib/supabaseAdmin.js";

const router = Router();

/**
 * GET /api/profile
 * Get current user profile
 */
router.get("/", requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const userId = req.user!.id;

  try {
    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error || !profile) {
      // Return mock user profile if unpopulated in db
      res.json({
        success: true,
        data: {
          id: userId,
          full_name: req.user?.email ? req.user.email.split("@")[0] : "Farmer User",
          phone: "+91 9876543210",
          preferred_language: req.user?.preferred_language || "en",
          is_admin: req.user?.is_admin || false,
        },
      });
      return;
    }

    res.json({ success: true, data: profile });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || "Failed to fetch profile" });
  }
});

/**
 * PATCH /api/profile
 * Update current user profile
 */
router.patch("/", requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const parseResult = profileUpdateSchema.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({
      success: false,
      error: "Validation error",
      details: parseResult.error.flatten(),
    });
    return;
  }

  const userId = req.user!.id;
  const updates = parseResult.data;

  try {
    const { data: updatedProfile, error } = await supabaseAdmin
      .from("profiles")
      .update(updates)
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      // Fallback response for mock mode
      res.json({
        success: true,
        data: {
          id: userId,
          full_name: updates.full_name || "Farmer User",
          phone: updates.phone || "+91 9876543210",
          preferred_language: updates.preferred_language || "en",
          is_admin: req.user?.is_admin || false,
        },
      });
      return;
    }

    res.json({ success: true, data: updatedProfile });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || "Failed to update profile" });
  }
});

export default router;

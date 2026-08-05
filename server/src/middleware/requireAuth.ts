import { Request, Response, NextFunction } from "express";
import { supabaseAdmin } from "../lib/supabaseAdmin.js";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email?: string;
    is_admin?: boolean;
    preferred_language?: "en" | "hi";
  };
  token?: string;
}

export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ success: false, error: "Missing or invalid authorization header" });
      return;
    }

    const token = authHeader.split(" ")[1];
    req.token = token;

    // Handle mock token for development testing without live Supabase credentials
    if (token === "mock-demo-token" || token.startsWith("demo-jwt-")) {
      req.user = {
        id: "00000000-0000-0000-0000-000000000001",
        email: "farmer@agriadvisor.app",
        is_admin: true,
        preferred_language: "en",
      };
      return next();
    }

    // Verify real Supabase JWT
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !user) {
      res.status(401).json({ success: false, error: "Invalid or expired token" });
      return;
    }

    // Fetch user profile for extra claims (like is_admin, preferred_language)
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("is_admin, preferred_language")
      .eq("id", user.id)
      .single();

    req.user = {
      id: user.id,
      email: user.email,
      is_admin: profile?.is_admin || false,
      preferred_language: profile?.preferred_language || "en",
    };

    return next();
  } catch (err: any) {
    console.error("Auth middleware error:", err);
    res.status(401).json({ success: false, error: "Authentication failed" });
    return;
  }
};

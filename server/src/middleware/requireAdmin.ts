import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./requireAuth.js";

export const requireAdmin = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user || !req.user.is_admin) {
    res.status(403).json({ success: false, error: "Access denied: Admin privileges required" });
    return;
  }
  next();
};

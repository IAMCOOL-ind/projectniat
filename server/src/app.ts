import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import farmRoutes from "./routes/farm.routes.js";
import advisoryRoutes from "./routes/advisory.routes.js";
import weatherRoutes from "./routes/weather.routes.js";
import marketRoutes from "./routes/market.routes.js";
import adminRoutes from "./routes/admin.routes.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Root Handler & Info Page
app.get("/", (_req: Request, res: Response) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>AgriAdvisor AI Backend API</title>
        <style>
          body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; text-align: center; padding: 50px; }
          .card { background: #1e293b; padding: 30px; border-radius: 12px; max-width: 500px; margin: 0 auto; border: 1px solid #334155; }
          h1 { color: #4ade80; margin-bottom: 10px; }
          a.btn { display: inline-block; background: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 15px; }
          a.btn:hover { background: #22c55e; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>🌾 AgriAdvisor AI Backend API</h1>
          <p>The backend REST API server is running successfully on port 4000.</p>
          <p>Please open the <strong>Frontend React UI</strong> in your browser:</p>
          <a class="btn" href="http://localhost:3000" target="_blank">Open Web Application (http://localhost:3000)</a>
          <br/><br/>
          <small><a href="/api/health" style="color: #94a3b8;">Check API Health (/api/health)</a></small>
        </div>
      </body>
    </html>
  `);
});

// Health Check
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "AgriAdvisor AI Backend API",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/farms", farmRoutes);
app.use("/api/advisories", advisoryRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/market-prices", marketRoutes);
app.use("/api/admin", adminRoutes);

// Global Error Handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || "Internal server error",
  });
});

export default app;

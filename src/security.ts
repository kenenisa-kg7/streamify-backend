import express, { Express } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

// Change these names if your .env uses different ones
const REQUIRED_ENV = ["DATABASE_URL", "JWT_SECRET", "CLIENT_URL"];

export function applySecurity(app: Express) {
  // Stop at startup if a setting is missing
  const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }

  // Railway and Render sit behind a proxy; this lets rate limiting see real IPs
  app.set("trust proxy", 1);

  app.use(helmet());

  // Only your frontend may call the API from a browser
  app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

  app.use(express.json({ limit: "10kb" }));
    // The AI routes call a paid API, so they get their own limits
  app.use(
    "/api/chat",
    rateLimit({
      windowMs: 60 * 60 * 1000,
      limit: 30,
      standardHeaders: true,
      legacyHeaders: false,
      message: { message: "Too many chat requests. Try again later." },
    })
  );
  app.use(
    "/api/recommendations",
    rateLimit({
      windowMs: 60 * 60 * 1000,
      limit: 60,
      standardHeaders: true,
      legacyHeaders: false,
      message: { message: "Too many requests. Try again later." },
    })
  );

  // Slows down password guessing
  app.use(
    "/api/auth",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 20,
      skipSuccessfulRequests: true, // only failed requests count
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: "Too many attempts. Try again in 15 minutes." },
    })
  );
}
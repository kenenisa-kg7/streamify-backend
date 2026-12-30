import "dotenv/config"; // keep first, so routes can read .env
import express, { NextFunction, Request, Response } from "express";
import { applySecurity } from "./security";
import authRoutes from "./routes/auth";
import profileRoutes from "./routes/profiles";
import watchlistRoutes from "./routes/watchlist";
import favoriteRoutes from "./routes/favorites";
import watchHistoryRoutes from "./routes/watchHistory";
import recommendationRoutes from "./routes/recommendations";
import chatRoutes from "./routes/chat";
const app = express();
const PORT = process.env.PORT || 5000;

// Security, CORS and JSON parsing. Must come before the routes
applySecurity(app);

// Test route
app.get("/", (req, res) => {
  res.json({ message: "Streamify API is running!" });
});

// Used by hosts and monitors to check the server is up
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/watch-history", watchHistoryRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/chat", chatRoutes);
// Unknown address
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Unexpected errors: log the details, send the user a safe message
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    message: status < 500 ? "Invalid request" : "Something went wrong",
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
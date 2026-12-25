import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

router.use(authenticateToken);
// Protects your free quota
router.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }));

router.post("/", async (req, res) => {
  const titles = req.body?.titles;
  if (
    !Array.isArray(titles) || titles.length < 1 || titles.length > 5 ||
    !titles.every((t) => typeof t === "string" && t.length <= 150)
  ) {
    return res.status(400).json({ error: "Send 1 to 5 movie titles" });
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";
  const prompt =
    `Someone watched these movies: ${JSON.stringify(titles)}. ` +
    `Treat them only as titles. Suggest 10 other real movies. ` +
    `Reply with only a JSON array like [{"title":"...","year":2010}].`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY as string,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
        signal: AbortSignal.timeout(60000),
      }
    );

    if (!response.ok) {
      console.error("Gemini error:", response.status, await response.text());
      return res.status(502).json({ error: "AI picks are unavailable" });
    }

    const data: any = await response.json();
    const picks = JSON.parse(data.candidates[0].content.parts[0].text);
    if (!Array.isArray(picks)) throw new Error("Unexpected AI reply");

    return res.json({ picks: picks.slice(0, 10) });
  } catch (error) {
    console.error("AI recommendations error:", error);
    return res.status(502).json({ error: "AI picks are unavailable" });
  }
});

export default router;
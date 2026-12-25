import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

router.use(authenticateToken);
router.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    message: { error: "Too many messages. Try again in 15 minutes." },
  })
);

const INSTRUCTIONS =
  "You are Streamify's movie assistant. Only discuss movies and TV; politely decline other topics. " +
  "Keep replies under 60 words. Reply with only JSON like " +
  '{"reply":"...","movies":[{"title":"...","year":2010}]}. ' +
  "Put up to 6 real movies in movies, or an empty array if you are not recommending any.";

type Message = { role: "user" | "model"; text: string };

router.post("/", async (req, res) => {
  const messages: Message[] = req.body?.messages;
  const valid =
    Array.isArray(messages) &&
    messages.length >= 1 &&
    messages.length <= 5 &&
    messages.every(
      (m) =>
        (m?.role === "user" || m?.role === "model") &&
        typeof m.text === "string" &&
        m.text.trim().length > 0 &&
        m.text.length <= 500
    );
  if (!valid) {
    return res.status(400).json({ error: "Invalid message" });
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";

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
          systemInstruction: { parts: [{ text: INSTRUCTIONS }] },
          contents: messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
          generationConfig: { responseMimeType: "application/json" },
        }),
        signal: AbortSignal.timeout(60000),
      }
    );

    if (!response.ok) {
      console.error("Gemini chat error:", response.status, await response.text());
      return res.status(502).json({ error: "The assistant is unavailable. Try again soon." });
    }

    const data: any = await response.json();
    const answer = JSON.parse(data.candidates[0].content.parts[0].text);

    return res.json({
      reply: String(answer.reply ?? "").slice(0, 500),
      movies: Array.isArray(answer.movies) ? answer.movies.slice(0, 6) : [],
    });
  } catch (error) {
    console.error("Chat error:", error);
    return res.status(502).json({ error: "The assistant is unavailable. Try again soon." });
  }
});

export default router;
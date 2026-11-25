const PRIMARY = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const FALLBACK = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";

export async function callGemini(prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("Gemini is not configured. Add GEMINI_API_KEY to Vercel environment variables and redeploy.");
  let lastError;
  for (const model of [...new Set([PRIMARY, FALLBACK])]) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);
    try {
      const url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent";
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.7, maxOutputTokens: 2048 } }), signal: controller.signal, cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        lastError = new Error(model + ": " + (data?.error?.message || ("HTTP " + res.status)));
        if ([400,401,403,404,429,503].includes(res.status)) continue;
        throw lastError;
      }
      const output = (data?.candidates?.[0]?.content?.parts || []).map(x => x.text || "").join("").trim();
      if (!output) throw new Error("Gemini returned an empty response. Please try again.");
      return { text: output, model };
    } catch (err) {
      lastError = err.name === "AbortError" ? new Error(model + ": request timed out after 45 seconds.") : err;
    } finally { clearTimeout(timer); }
  }
  throw lastError || new Error("Gemini could not complete the request.");
}

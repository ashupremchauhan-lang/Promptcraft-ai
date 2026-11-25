const PRIMARY = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const FALLBACK = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";
const BACKUP = process.env.GEMINI_BACKUP_MODEL || "gemini-3.6-flash";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function getRetryDelay(data, attempt) {
  const retryInfo = data?.error?.details?.find((item) =>
    String(item["@type"] || "").includes("RetryInfo")
  );
  const retrySeconds = Number.parseFloat(String(retryInfo?.retryDelay || "").replace("s", ""));
  if (Number.isFinite(retrySeconds) && retrySeconds > 0) {
    return Math.min(retrySeconds * 1000, 5000);
  }
  return attempt === 0 ? 1200 : 2500;
}

export async function callGemini(prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("Gemini is not configured. Add GEMINI_API_KEY to Vercel environment variables and redeploy.");
  }

  const models = [...new Set([PRIMARY, FALLBACK, BACKUP].filter(Boolean))];
  let lastError;

  for (const model of models) {
    // Retry temporary server overload once before moving to the next model.
    for (let attempt = 0; attempt < 2; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 45000);

      try {
        const url = "https://generativelanguage.googleapis.com/v1beta/models/" +
          encodeURIComponent(model) + ":generateContent";

        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": key
          },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
          }),
          signal: controller.signal,
          cache: "no-store"
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          const message = data?.error?.message || ("HTTP " + response.status);
          lastError = new Error(model + ": " + message);

          if (response.status === 503 && attempt === 0) {
            await sleep(getRetryDelay(data, attempt));
            continue;
          }

          // 429 quota/rate limits and unavailable models should not be retried
          // repeatedly; move to the next configured model.
          if ([400, 401, 403, 404, 429, 503].includes(response.status)) {
            break;
          }
          throw lastError;
        }

        const output = (data?.candidates?.[0]?.content?.parts || [])
          .map((part) => part.text || "")
          .join("")
          .trim();

        if (!output) {
          throw new Error(model + ": Gemini returned an empty response.");
        }

        return { text: output, model };
      } catch (error) {
        lastError = error.name === "AbortError"
          ? new Error(model + ": request timed out after 45 seconds.")
          : error;
        if (attempt === 0 && error.name === "AbortError") continue;
        break;
      } finally {
        clearTimeout(timer);
      }
    }
  }

  throw new Error(
    "All configured Gemini models are temporarily unavailable. " +
    "Please wait 30–60 seconds and try again. Last error: " +
    (lastError?.message || "Unknown Gemini API error")
  );
}

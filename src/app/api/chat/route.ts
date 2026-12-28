import type { NextRequest } from "next/server";
import { getPortfolioAssistantPrompt } from "@/lib/portfolioKnowledge";
import { checkRateLimit } from "@/lib/rateLimit";

const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";
const GROQ_MODEL = process.env.GROQ_CHAT_MODEL?.trim() || DEFAULT_GROQ_MODEL;
const MODEL_RETIRED_PATTERN = /model_decommissioned|model_not_found/i;

function requestGroq(
  model: string,
  apiKey: string,
  systemPrompt: string,
  messages: unknown[],
) {
  return fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      model,
      max_completion_tokens: 1500,
      temperature: 0.2,
      ...(model.startsWith("openai/gpt-oss-")
        ? { reasoning_effort: "low" }
        : {}),
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        ...messages,
      ],
    }),
  });
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "anonymous";

    const { ok, resetIn } = checkRateLimit(ip);
    if (!ok) {
      return Response.json(
        { error: "Too many requests. Please wait a moment." },
        { status: 429, headers: { "Retry-After": String(resetIn) } },
      );
    }

    const { messages, currentProjectSlug } = await req.json().catch(() => ({}));

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > 20
    ) {
      return Response.json(
        { error: "Invalid messages payload" },
        { status: 400 },
      );
    }

    const last = messages.at(-1);
    if (last?.role !== "user" || typeof last?.content !== "string") {
      return Response.json(
        { error: "Invalid message format" },
        { status: 400 },
      );
    }

    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey) {
      return Response.json({
        reply:
          "Assistant is in offline demo mode. Feel free to contact Vaibhav directly at vs7977722@gmail.com!",
      });
    }

    const systemPrompt = getPortfolioAssistantPrompt(
      currentProjectSlug,
      messages,
    );
    const recentMessages = messages.slice(-6);

    let model = GROQ_MODEL;
    let res = await requestGroq(model, apiKey, systemPrompt, recentMessages);

    if (!res.ok) {
      const errBody = (await res.text().catch(() => "")).slice(0, 500);
      console.error("Groq API error:", res.status, model, errBody);

      if (
        (res.status === 400 || res.status === 404) &&
        model !== DEFAULT_GROQ_MODEL &&
        MODEL_RETIRED_PATTERN.test(errBody)
      ) {
        console.warn(
          `Retrying Groq request with fallback model ${DEFAULT_GROQ_MODEL}; update or remove GROQ_CHAT_MODEL env var.`,
        );
        model = DEFAULT_GROQ_MODEL;
        res = await requestGroq(model, apiKey, systemPrompt, recentMessages);
        if (!res.ok) {
          const fallbackErr = (await res.text().catch(() => "")).slice(0, 500);
          console.error(
            "Groq fallback API error:",
            res.status,
            model,
            fallbackErr,
          );
          return Response.json(
            { error: "Upstream service error" },
            { status: 502 },
          );
        }
      } else {
        return Response.json(
          { error: "Upstream service error" },
          { status: 502 },
        );
      }
    }

    const data = await res.json();
    const reply =
      data.choices?.[0]?.message?.content?.trim() || "No response received.";

    return Response.json({ reply });
  } catch (err) {
    console.error("Chat route error:", err);
    return Response.json(
      { error: "Failed to process chat request" },
      { status: 500 },
    );
  }
}

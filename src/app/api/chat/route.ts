import type { NextRequest } from "next/server";
import { getPortfolioAssistantPrompt } from "@/lib/portfolioKnowledge";
import { checkRateLimit } from "@/lib/rateLimit";

const GROQ_MODEL = process.env.GROQ_CHAT_MODEL || "llama-3.3-70b-versatile";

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

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return Response.json({
        reply:
          "Assistant is in offline demo mode. Feel free to contact Vaibhav directly at vs7977722@gmail.com!",
      });
    }

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        max_tokens: 700,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content: getPortfolioAssistantPrompt(currentProjectSlug, messages),
          },
          ...messages.slice(-6),
        ],
      }),
    });

    if (!res.ok) {
      return Response.json(
        { error: "Upstream service error" },
        { status: 502 },
      );
    }

    const data = await res.json();
    const reply =
      data.choices?.[0]?.message?.content?.trim() || "No response received.";

    return Response.json({ reply });
  } catch {
    return Response.json(
      { error: "Failed to process chat request" },
      { status: 500 },
    );
  }
}

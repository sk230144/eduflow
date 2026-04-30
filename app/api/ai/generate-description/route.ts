import { NextRequest } from "next/server";
import { streamText } from "ai";
import { geminiFlash } from "@/lib/ai";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !["instructor", "admin"].includes(session.role)) {
    return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403 });
  }

  const { title, tags } = await req.json();

  const result = streamText({
    model: geminiFlash,
    prompt: `Write a compelling, engaging course description for an online course titled "${title}" with tags: ${tags?.join(", ") || "general"}.

The description should be 2-3 paragraphs, written in second person ("you will learn..."), highlight practical outcomes, and be suitable for an EdTech platform. Be specific and inspiring.`,
  });

  return result.toTextStreamResponse();
}

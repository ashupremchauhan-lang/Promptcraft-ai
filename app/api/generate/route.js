import { NextResponse } from "next/server";
import { callGemini } from "../_lib/gemini";
export const runtime = "nodejs";
export async function POST(request) {
 try {
  const body = await request.json();
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) return NextResponse.json({error:"Enter a prompt to generate a response."},{status:400});
  if (prompt.length > 16000) return NextResponse.json({error:"The prompt is too long. Keep it under 16,000 characters."},{status:400});
  const result = await callGemini(prompt);
  return NextResponse.json({response:result.text,model:result.model});
 } catch (error) {
  console.error("Response generation failed:",error);
  return NextResponse.json({error:error.message || "Gemini could not generate a response."},{status:502});
 }
}

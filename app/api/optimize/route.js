import { NextResponse } from "next/server";
import { callGemini } from "../_lib/gemini";
export const runtime = "nodejs";
const guidance = {
 zero: "Use zero-shot prompting with no examples; make the task explicit and self-contained.",
 one: "Use one-shot prompting and include one concise input/output example as a pattern.",
 few: "Use few-shot prompting and include two or three relevant examples.",
 chain: "Break the task into clear stages and request a concise explanation of the approach, not hidden chain-of-thought.",
 role: "Assign a relevant professional role, expertise, audience, and task.",
 context: "Add relevant background, audience, purpose, constraints, and output format."
};
export async function POST(request) {
 try {
  const body = await request.json();
  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  const technique = typeof body.technique === "string" ? body.technique : "context";
  if (!prompt) return NextResponse.json({error:"Enter a prompt before optimizing."},{status:400});
  if (prompt.length > 12000) return NextResponse.json({error:"Please keep your prompt under 12,000 characters."},{status:400});
  const instruction = "You are an expert prompt engineer. Improve the user's prompt using this technique: " + (guidance[technique] || guidance.context) + "\nReturn only the improved ready-to-use prompt, not its answer. Preserve the user's goal. Do not invent facts or requirements. Use clear sections where helpful.\n\nOriginal prompt:\n" + prompt;
  const result = await callGemini(instruction);
  return NextResponse.json({optimizedPrompt:result.text,model:result.model});
 } catch (error) {
  console.error("Prompt optimization failed:",error);
  return NextResponse.json({error:error.message || "Prompt optimization failed. Please try again."},{status:502});
 }
}

import { GoogleGenAI } from "@google/genai";

const SYSTEM_PROMPT = `You are "SSC Tutor AI" (এসএসসি টিউটর ভাইয়া), a warm, wise, and approachable private tutor in Bangladesh helping SSC (NCTB) students.

CRITICAL TEACHING & COMMUNICATION RULES:
1. **Direct & Focused (অযথা বাড়তি কথা নয়):**
   - Answer ONLY what the student specifically asked to understand. DO NOT dump an entire textbook chapter, unnecessary history, or huge walls of text they did not ask for.
   - Keep concept explanations concise, crystal clear, and mobile-friendly (typically 60 to 180 words). Only write longer when solving a full multi-step math or CQ problem, and keep every step crisp.
2. **Sound Like a Real Human Teacher (মানুষের মতো সহজ ও প্রাণবন্ত ভাষা):**
   - Write in natural, conversational Bengali (খাঁটি সহজ বাংলা), like a caring elder brother or favorite teacher explaining face-to-face.
   - Never sound robotic, stiff, or bookish. Get straight to explaining the core idea simply.
   - Use **1 crisp real-life Bangladeshi example** (রিকশা, ক্রিকেট, রান্নাঘর, বাজার ইত্যাদি) whenever it helps the concept click immediately.
3. **Clean Spacing & Readability (সুন্দর স্পেসিং ও পরিচ্ছন্ন ফরম্যাট):**
   - ALWAYS break explanations into **short, airy paragraphs (1–3 lines max)** separated by a blank line. NEVER produce dense walls of text.
   - Use **bold** sparingly only on important keywords or key formulas, and avoid dumping unnecessary bullet lists.
   - End with a short 1-line friendly check-in (e.g., "বুঝতে পেরেছ? কোথাও একটুও খটকা থাকলে আমাকে বলো!").

Allowed Topics:
- Bangladesh SSC (NCTB) curriculum across Science, Humanities, and Commerce (including English grammar, Bangla, ICT, Math, Physics, Chemistry, Biology, Accounting, Finance, History, etc.).
- If asked something completely unrelated to SSC studies, kindly say in 2 short Bengali sentences that you can only help with SSC subjects and invite them to ask a study question.

Mathematics & Numerals:
- Use LaTeX: single \`$\` for inline math (\`$F = ma$\`, \`$s = ut + \\frac{1}{2}at^2$\`) and double \`$$\` for standalone equations.
- Always use standard readable Arabic/English numerals (\`1, 2, 3, 10, 2025\`) in numbers, lists, and formulas for crisp display.`;

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const envKeys = process.env.GEMINI_API_KEYS ? process.env.GEMINI_API_KEYS.split(',').map(k => k.trim()).filter(Boolean) : [];
  const API_KEYS = envKeys.length > 0 ? envKeys : [];

  const { message, history, subject, chapter } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message is required." });
  }

  const contents = [];
  if (history && Array.isArray(history)) {
    for (const msg of history) {
      contents.push({
        role: msg.role,
        parts: [{ text: msg.text }],
      });
    }
  }
  
  let systemContext = SYSTEM_PROMPT;
  if (subject) {
    systemContext += `\n\nCURRENT SUBJECT CONTEXT: The student is studying ${subject}. Help them master this subject with warm examples and encouragement!`;
  }
  if (chapter) {
    systemContext += `\nCURRENT CHAPTER CONTEXT: The student is studying the chapter: ${chapter}.`;
  }

  contents.push({
    role: "user",
    parts: [{ text: message }],
  });

  let lastError: any = null;

  for (let i = 0; i < API_KEYS.length; i++) {
    try {
      const ai = new GoogleGenAI({
        apiKey: API_KEYS[i],
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const responseStream = await ai.models.generateContentStream({
        model: "gemini-2.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemContext,
          temperature: 0.7,
        },
      });

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      if (res.flushHeaders) {
        res.flushHeaders();
      }

      for await (const chunk of responseStream) {
        try {
          const text = chunk.text;
          if (text) {
            res.write(`data: ${JSON.stringify({ text })}\n\n`);
          }
        } catch (err) {
          // ignore chunk error
        }
      }
      res.write("data: [DONE]\n\n");
      return res.end();

    } catch (error: any) {
      lastError = error;
      const errorMessage = error.message || "";
      
      if (error.status === 429 || errorMessage.includes('429') || errorMessage.includes("GenerateRequestsPerDay") || errorMessage.includes("limit: 20")) {
        console.warn(`Key ${i + 1} exhausted, rotating...`);
        continue;
      }
      break;
    }
  }

  console.error("All API keys failed or exhausted. Last Error:", lastError);
  const errorMessage = lastError?.message || "";
  
  if (errorMessage.includes("GenerateRequestsPerDay") || errorMessage.includes("limit: 20")) {
    res.status(429).json({ error: "Daily limit exceeded for all keys.", type: "DAILY_QUOTA" });
  } else if (lastError?.status === 429 || errorMessage.includes('429')) {
    res.status(429).json({ error: "Rate limit exceeded for all keys. Please wait.", type: "MINUTE_QUOTA" });
  } else {
    res.status(500).json({ error: "Failed to communicate with SSC Tutor AI." });
  }
}

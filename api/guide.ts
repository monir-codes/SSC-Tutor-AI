import { GoogleGenAI } from "@google/genai";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const envKeys = process.env.GEMINI_API_KEYS
    ? process.env.GEMINI_API_KEYS.split(",").map((k) => k.trim()).filter(Boolean)
    : [];

  if (envKeys.length === 0) {
    return res.status(500).json({ error: "GEMINI_API_KEYS is missing." });
  }

  const { subject, subjectCode, chapter } = req.body || {};

  if (!subject || !chapter) {
    return res.status(400).json({ error: "Subject and chapter are required." });
  }

  const prompt = `You are a world-class SSC (Bangladesh NCTB curriculum) master educator and guidebook author (like the highest quality academic study guides in Bangladesh).

Create an easy-to-understand, authentic, exam-focused Digital Study Guide for:
Subject: ${subject} (Code: ${subjectCode || "SSC"})
Chapter: ${chapter}

CRITICAL QUALITY & STYLE RULES:
1. Language: Clear, warm, effortless conversational Bengali (সহজ বাংলা). Keep every point crisp, student-friendly, and directly useful—NO bloated filler.
2. Authentic NCTB Alignment: 100% aligned with the Bangladesh NCTB textbook & SSC Board Exam patterns (Dhaka, Rajshahi, Chattogram, Cumilla, Jashore, Sylhet, Barishal, Dinajpur, Mymensingh).
3. Math & Science: Use LaTeX inline \`$...$\` for formulas, symbols, and equations (e.g., \`$F = ma$\`, \`$H_2SO_4$\`).
4. NUMERAL RULE: ALWAYS use standard English/Arabic numerals (1, 2, 3, 2024, 25) for all numbers, marks, and years. NEVER use Bengali digits (০, ১, ২, ৩).
5. Return ONLY a raw valid JSON object matching this exact schema:

{
  "chapterTitle": "${chapter}",
  "subjectName": "${subject}",
  "overview": "2 short airy paragraphs (separated by \\n\\n) explaining what this chapter is really about in simple everyday words, plus why it matters for SSC.",
  "keyPoints": [
    {
      "title": "গুরুত্বপূর্ণ টপিক বা সংজ্ঞার নাম",
      "explanation": "2-3 সহজ লাইনে মূল কথা ও 1টি বাস্তব উদাহরণ।"
    }
  ],
  "formulasOrRules": [
    "সূত্র বা নিয়ম 1 (যেমন: বেগ $v = \\\\frac{s}{t}$, একক $m/s$ — কোথায় ব্যবহৃত হয় তা 1 লাইনে)"
  ],
  "knowledgeQuestions": [
    {
      "q": "1 নম্বরের জ্ঞানমূলক প্রশ্ন (ক)?",
      "a": "একদম নিখুঁত 1-2 লাইনের বোর্ড স্ট্যান্ডার্ড উত্তর।",
      "boardHint": "ঢাকা 2024, রাজশাহী 2023"
    }
  ],
  "comprehensionQuestions": [
    {
      "q": "2 নম্বরের অনুধাবনমূলক প্রশ্ন (খ) — যেমন '...বলতে কী বোঝায়?' বা 'কেন ঘটে?'",
      "a": "বোর্ড নিয়ম অনুযায়ী 2 প্যারায় স্পষ্ট ব্যাখ্যা (প্রথম প্যারায় মূল উত্তর, দ্বিতীয় প্যারায় কারণ/ব্যাখ্যা)।",
      "boardHint": "চট্টগ্রাম 2023, যশোর 2022"
    }
  ],
  "cqStrategy": "এই অধ্যায় থেকে গ (3 নম্বর) ও ঘ (4 নম্বর) সৃজনশীল প্রশ্ন কোন কোন টপিক থেকে আসে এবং পুরো নম্বর পাওয়ার কৌশল (সংক্ষেপে 3-4 লাইন)।",
  "mcqTricks": [
    "বহুনির্বাচনি (MCQ) দ্রুত সমাধানের শর্টকাট টিপস ও কমন ভুল এড়ানোর উপায়..."
  ]
}

Generate 4-5 \`keyPoints\`, 3-5 \`formulasOrRules\` (for Humanities/Bangla/English/Commerce subjects put important dates/rules/principles here), 5 \`knowledgeQuestions\`, 4 \`comprehensionQuestions\`, and 3 \`mcqTricks\`.`;

  let lastError: any = null;

  for (let i = 0; i < envKeys.length; i++) {
    try {
      const ai = new GoogleGenAI({
        apiKey: envKeys[i],
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      return res.json(parsed);
    } catch (error: any) {
      lastError = error;
      const msg = error?.message || "";
      if (
        error?.status === 429 ||
        msg.includes("429") ||
        msg.includes("GenerateRequestsPerDay") ||
        msg.includes("limit: 20")
      ) {
        console.warn(`Guide API key ${i + 1} exhausted, rotating...`);
        continue;
      }
      break;
    }
  }

  console.error("Guide generation failed:", lastError);
  if (lastError?.status === 429 || (lastError?.message || "").includes("429")) {
    return res.status(429).json({ error: "Rate limit exceeded. Please wait a moment." });
  }
  return res.status(500).json({ error: "Failed to generate chapter study guide." });
}

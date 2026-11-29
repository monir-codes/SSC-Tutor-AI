import { GoogleGenAI } from "@google/genai";

function safeParseGuideJson(raw: string, subject: string, chapter: string) {
  if (!raw || typeof raw !== "string") {
    throw new Error("Empty model response");
  }

  let cleaned = raw.trim();

  // Strip optional markdown code fences
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  }

  // Extract outermost JSON object if surrounded by extra text
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  let parsed: any = null;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    // Repair unescaped LaTeX backslashes (e.g. \frac, \alpha, \propto) inside JSON strings
    const repaired = cleaned.replace(
      /\\(?!["\\/bfnrtu]|u[0-9a-fA-F]{4})/g,
      "\\\\"
    );
    parsed = JSON.parse(repaired);
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Invalid guide JSON structure");
  }

  // Normalize arrays & required strings so UI never breaks
  return {
    chapterTitle: String(parsed.chapterTitle || chapter),
    subjectName: String(parsed.subjectName || subject),
    vviTopics: Array.isArray(parsed.vviTopics) ? parsed.vviTopics : [],
    overview: String(parsed.overview || ""),
    keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
    formulasOrRules: Array.isArray(parsed.formulasOrRules) ? parsed.formulasOrRules : [],
    commonMistakes: Array.isArray(parsed.commonMistakes) ? parsed.commonMistakes : [],
    knowledgeQuestions: Array.isArray(parsed.knowledgeQuestions) ? parsed.knowledgeQuestions : [],
    comprehensionQuestions: Array.isArray(parsed.comprehensionQuestions) ? parsed.comprehensionQuestions : [],
    cqStrategy: String(parsed.cqStrategy || ""),
    mcqTricks: Array.isArray(parsed.mcqTricks) ? parsed.mcqTricks : [],
    practiceMcqs: Array.isArray(parsed.practiceMcqs) ? parsed.practiceMcqs : [],
  };
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const envKeys = process.env.GEMINI_API_KEYS
    ? process.env.GEMINI_API_KEYS.split(",").map((k) => k.trim()).filter(Boolean)
    : process.env.GEMINI_API_KEY
    ? [process.env.GEMINI_API_KEY.trim()]
    : [];

  const groqKey = process.env.GROQ_API_KEY?.trim() || "";

  if (envKeys.length === 0 && !groqKey) {
    return res.status(500).json({ error: "GEMINI_API_KEYS is missing." });
  }

  const { subject, subjectCode, chapter } = req.body || {};

  if (!subject || !chapter) {
    return res.status(400).json({ error: "Subject and chapter are required." });
  }

  const prompt = `You are a world-class SSC (Bangladesh NCTB curriculum) master educator and guidebook author dedicated to ensuring NO student ever gets a poor result after studying here.

Create a complete, high-yield, exam-focused Digital Study Guide & Chapter Mastery Test for:
Subject: ${subject} (Code: ${subjectCode || "SSC"})
Chapter: ${chapter}

CRITICAL QUALITY & EXAM-GUARANTEE RULES:
1. Language: Clear, warm, effortless conversational Bengali (সহজ বাংলা). Keep every point crystal-clear and easy to memorize ("ঠাডা মুখস্থ করার মতো সহজ ও স্পষ্ট").
2. Authentic NCTB Alignment: 100% aligned with the Bangladesh NCTB syllabus & SSC Board Exam patterns (Dhaka, Rajshahi, Chattogram, Cumilla, Jashore, Sylhet, Barishal, Dinajpur, Mymensingh).
3. Math & Science: Use LaTeX inline \`$...$\` for formulas, symbols, and equations (e.g., \`$F = ma$\`, \`$H_2SO_4$\`). Properly double-escape ALL backslashes in JSON strings (like \`\\\\frac{1}{2}\`).
4. NUMERAL RULE: ALWAYS use standard English/Arabic numerals (1, 2, 3, 2024, 25) for all numbers, marks, and years. NEVER use Bengali digits (০, ১, ২, ৩).
5. Return ONLY a raw valid JSON object matching this exact schema:

{
  "chapterTitle": "${chapter}",
  "subjectName": "${subject}",
  "vviTopics": [
    {
      "topic": "পরীক্ষায় নিশ্চিত আসার মতো টপিকের নাম",
      "priority": "★★★ 100% কমন (V.V.I)",
      "mustKnow": "1-2 লাইনে ঠিক কী মুখস্থ ও আয়ত্ত করতে হবে যাতে 1 নম্বরও না কাটা যায়।"
    }
  ],
  "overview": "2 short airy paragraphs (separated by \\n\\n) explaining what this chapter is really about in simple everyday words, plus what marks usually come from it in SSC.",
  "keyPoints": [
    {
      "title": "গুরুত্বপূর্ণ টপিক বা সংজ্ঞার নাম",
      "explanation": "2-3 সহজ লাইনে মূল কথা ও 1টি বাস্তব উদাহরণ।"
    }
  ],
  "formulasOrRules": [
    "সূত্র বা নিয়ম 1 (যেমন: বেগ $v = \\\\frac{s}{t}$, একক $m/s$ — কোথায় ব্যবহৃত হয় তা 1 লাইনে)"
  ],
  "commonMistakes": [
    "পরীক্ষার হলে শিক্ষার্থীরা যে কমন ভুলটি করে নম্বর হারায় এবং কীভাবে সেটি এড়াবে..."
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
    "বহুনির্বাচনি (MCQ) দ্রুত সমাধানের শর্টকাট টিপস..."
  ],
  "practiceMcqs": [
    {
      "id": "m-1",
      "question": "বোর্ড পরীক্ষার ধাঁচের অত্যন্ত গুরুত্বপূর্ণ MCQ প্রশ্ন (সাধারণ বহুনির্বাচনি ও বহুপদী i, ii, iii সমাপ্তিসূচক প্রশ্নের মিশ্রণ)...",
      "options": ["ক. অপশন 1", "খ. অপশন 2", "গ. অপশন 3", "ঘ. অপশন 4"],
      "correctAnswer": "ক. অপশন 1",
      "explanation": "কেন এটি সঠিক উত্তর তার 1-2 লাইনের সহজ ব্যাখ্যা যাতে শিক্ষার্থী সাথে সাথে মুখস্থ করে ফেলতে পারে।"
    }
  ]
}

Generate:
- 4 \`vviTopics\` (the absolute highest-priority exam topics of this chapter)
- 4-5 \`keyPoints\`
- 4-5 \`formulasOrRules\` (for Humanities/Bangla/English/Commerce subjects put key rules/dates/grammar structures)
- 3 \`commonMistakes\`
- 6 \`knowledgeQuestions\`
- 4 \`comprehensionQuestions\`
- 3 \`mcqTricks\`
- 8 \`practiceMcqs\` following authentic Bangladesh SSC Board MCQ types (include 2-3 বহুপদী সমাপ্তিসূচক i, ii, iii questions and 5-6 direct conceptual/math MCQs). VERIFY all math & facts and ensure \`correctAnswer\` matches one of the 4 \`options\` character-for-character!`;

  const models = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash"];
  let lastError: any = null;

  // Rotate across all keys and model tiers before giving up (never prematurely break)
  for (const modelName of models) {
    for (let i = 0; i < envKeys.length; i++) {
      try {
        const ai = new GoogleGenAI({
          apiKey: envKeys[i],
          httpOptions: { headers: { "User-Agent": "aistudio-build" } },
        });

        const isGemini25 = modelName.includes("2.5");
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.25,
            abortSignal: AbortSignal.timeout(18000),
            ...(isGemini25 ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
          },
        });

        const parsed = safeParseGuideJson(response.text || "", subject, chapter);
        if (!parsed.overview && parsed.keyPoints.length === 0 && parsed.knowledgeQuestions.length === 0) {
          throw new Error("Incomplete guide payload from Gemini");
        }
        return res.status(200).json(parsed);
      } catch (error: any) {
        lastError = error;
        console.warn(`Guide attempt failed (${modelName}, key ${i + 1}):`, error?.message || error);
      }
    }
  }

  // Optional Groq JSON fallback if configured
  if (groqKey) {
    try {
      const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
          temperature: 0.25,
        }),
      });
      if (groqRes.ok) {
        const groqData = await groqRes.json();
        const content = groqData?.choices?.[0]?.message?.content || "";
        const parsed = safeParseGuideJson(content, subject, chapter);
        return res.status(200).json(parsed);
      }
    } catch (groqErr) {
      lastError = groqErr;
      console.warn("Groq guide fallback failed:", groqErr);
    }
  }

  console.error("Guide generation exhausted all attempts:", lastError);
  if (lastError?.status === 429 || (lastError?.message || "").includes("429")) {
    return res.status(429).json({ error: "Rate limit exceeded. Retrying shortly..." });
  }
  return res.status(503).json({ error: "Guide server busy, retrying..." });
}

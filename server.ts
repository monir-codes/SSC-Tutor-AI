import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Authentic Bangladeshi Local Teacher & SSC AI Tutor System Prompt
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

  const envKeys = process.env.GEMINI_API_KEYS ? process.env.GEMINI_API_KEYS.split(',').map(k => k.trim()).filter(Boolean) : [];
  const API_KEYS = envKeys.length > 0 ? envKeys : [];

  const runWithKeyRotation = async (res: any, operation: (ai: any) => Promise<any>) => {
    let lastError: any = null;
    
    for (let i = 0; i < API_KEYS.length; i++) {
      try {
        const ai = new GoogleGenAI({
          apiKey: API_KEYS[i],
          httpOptions: { headers: { "User-Agent": "aistudio-build" } },
        });
        
        await operation(ai);
        return; // Success! Exit loop
      } catch (error: any) {
        lastError = error;
        const errorMessage = error.message || "";
        
        // Quota rotation
        if (error.status === 429 || errorMessage.includes('429') || errorMessage.includes("GenerateRequestsPerDay") || errorMessage.includes("limit: 20")) {
          console.warn(`Key ${i + 1} exhausted, rotating to next key...`);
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
  };

  // Chat Endpoint
  app.post("/api/chat", async (req, res) => {
    await runWithKeyRotation(res, async (ai) => {
      const { message, history, subject, chapter } = req.body;

      if (!message) {
        return res.status(400).json({ error: "Message is required." });
      }

      let systemContext = SYSTEM_PROMPT;
      if (subject) {
        systemContext += `\n\nCURRENT SUBJECT CONTEXT: The student is studying ${subject}. Help them master this subject with warm examples and encouragement!`;
      }
      if (chapter) {
        systemContext += `\nCURRENT CHAPTER CONTEXT: The student is studying the chapter: ${chapter}.`;
      }

      const contents = [];
      if (history && Array.isArray(history)) {
        for (const msg of history) {
          contents.push({
            role: msg.role,
            parts: [{ text: msg.text }]
          });
        }
      }
      contents.push({
        role: "user",
        parts: [{ text: message }]
      });

      const responseStream = await ai.models.generateContentStream({
        model: "gemini-2.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemContext,
          temperature: 0.7,
        }
      });

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders();

      for await (const chunk of responseStream) {
        try {
          const text = chunk.text;
          if (text) {
            res.write(`data: ${JSON.stringify({ text })}\n\n`);
          }
        } catch (err) {
          // Ignore partial metadata chunk errors
        }
      }
      res.write("data: [DONE]\n\n");
      res.end();
    });
  });

  // Practice & Board Question Generator
  app.post("/api/practice/generate", async (req, res) => {
    await runWithKeyRotation(res, async (ai) => {
      const { subject, chapter, difficulty, questionType, board, year, count = 5 } = req.body;

      let boardRequirement = "";
      if (board && board !== "all") {
        boardRequirement += `\n- Target Board: ${board.toUpperCase()} BOARD (or recent board questions if specific year).`;
      }
      if (year && year !== "all") {
        boardRequirement += `\n- Target Year: ${year}.`;
      }

      const prompt = `Generate ${count} authentic SSC practice questions for a Bangladesh SSC student (NCTB curriculum).
Subject: ${subject}
Chapter: ${chapter || 'Full Syllabus'}
Difficulty: ${difficulty}
Question Type: ${questionType || 'MCQ'}
${boardRequirement}

IMPORTANT RULES:
1. Be conceptually accurate and match Bangladesh SSC board exam standards.
2. YOU MUST ONLY GENERATE AUTHENTIC, REAL PREVIOUS SSC BOARD QUESTIONS from past exams (e.g. Dhaka Board 2024/2023, Rajshahi Board 2023, Chittagong Board 2022, Comilla Board 2023, Jessore Board 2024, Dinajpur Board, etc.).
3. Label each question with its exact board and year in the \`boardInfo\` field (e.g. "ঢাকা বোর্ড 2023", "রাজশাহী বোর্ড 2024", "যশোর বোর্ড 2022"). Set \`isBoardQuestion\` to true.
4. Provide a friendly, teacher-style step-by-step explanation in Bangla for the correct answer.
5. Provide an easy learning tip for each question.
6. NUMERAL REQUIREMENT: ALWAYS use standard English/Arabic numerals (1, 2, 3, 2024, 25, 75) for all digits, years, marks, and math values. NEVER output Bengali digits (০, ১, ২, ৩, ইত্যাদি).
7. Output must be valid JSON array of objects.

Response format:
[
  {
    "id": "q-1",
    "text": "প্রশ্নটি বাংলায়...",
    "options": ["ক. অপশন 1", "খ. অপশন 2", "গ. অপশন 3", "ঘ. অপশন 4"],
    "correctAnswer": "ক. অপশন 1",
    "explanation": "শিক্ষক সুলভ সহজ ভাষায় ধাপে ধাপে ব্যাখ্যা...",
    "tips": "মনে রাখার সহজ টেকনিক...",
    "isBoardQuestion": true,
    "boardInfo": "ঢাকা বোর্ড 2023"
  }
]`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.2,
        }
      });

      const data = JSON.parse(response.text || '[]');
      res.json({ questions: data });
    });
  });

  // Model Tests & Board Exam Papers Generator (Authentic NCTB Hall Paper with MCQ + CQ & Watermark)
  app.post("/api/tests/generate", async (req, res) => {
    await runWithKeyRotation(res, async (ai) => {
      const {
        subject,
        subjectCode,
        syllabusType,
        difficulty,
        board,
        year,
        examMode,
        chapter,
        count = 10,
        paperType = "full", // "full" | "mcq" | "cq"
      } = req.body;

      const mcqCount = paperType === "cq" ? 0 : Number(count) || 10;
      const cqCount = paperType === "mcq" ? 0 : Math.min(3, Math.max(1, Math.round((Number(count) || 10) / 4)));

      let modeDescription = "";
      if (examMode === "board_exam") {
        modeDescription = `Generate an authentic SSC Board Examination Hall Paper based on past SSC Board exam questions.
Target Board: ${board && board !== 'all' ? board.toUpperCase() : 'ALL BOARDS COMMON SUGGESTION (বিগত 7 বছরের সর্বাধিক কমন ও রিপিটেড প্রশ্ন)'}
Target Year / Session: ${year ? year : '2024/2025'}`;
      } else if (examMode === "chapter_drill") {
        modeDescription = `Generate a Chapter-wise SSC Board Drill focusing exclusively on Chapter: ${chapter || 'Important Chapters'} from past SSC Board exams.`;
      } else {
        modeDescription = `Generate a Full Syllabus Authentic SSC Board Suggestion & Test Paper matching official Bangladesh NCTB examination standards.`;
      }

      const prompt = `You are the chief question paper setter and researcher for the Bangladesh Secondary Education Board (NCTB SSC Examination).
Task: ${modeDescription}

Target Subject: ${subject}
Subject Code: ${subjectCode || "136"}
Paper Type Requested: ${paperType} (full = MCQ + CQ, mcq = only MCQ, cq = only CQ)
Difficulty: ${difficulty || 'Board Standard'}

CRITICAL SSC NCTB BOARD EXAM STRUCTURE & ACCURACY INSTRUCTIONS:
1. AUTHENTIC BOARD EXAM MIX (বোর্ড পরীক্ষার আসল প্রশ্নের ধরন):
   - Use ONLY real/authentic Bangladesh SSC Board Examination patterns (2018 থেকে 2024).
   - Mix authentic board MCQ formats just like real SSC Board question papers:
     * সাধারণ বহুনির্বাচনি (Direct knowledge/numerical MCQs)
     * বহুপদী সমাপ্তিসূচক MCQ (Multi-statement i, ii, iii items with options "ক. i ও ii", "খ. i ও iii", "গ. ii ও iii", "ঘ. i, ii ও iii")
     * অভিন্ন তথ্যভিত্তিক/উদ্দীপক-নির্ভর MCQ where appropriate.
2. RESEARCH REPETITION: Record authentic board appearances in \`boardInfo\` (e.g. "ঢাকা বোর্ড 2024, রাজশাহী বোর্ড 2022, যশোর বোর্ড 2020") and highlight high-yield frequency in \`frequencyTag\`.
3. STRICT ANSWER VERIFICATION:
   - Double-check ALL calculations, units, signs, and facts BEFORE writing \`correctAnswer\`.
   - Set \`correctAnswer\` to the EXACT character-for-character string of one option in \`options\` (including the "ক. "/"খ. "/"গ. "/"ঘ. " prefix and any LaTeX \`$...$\`).
   - Provide clear step-by-step teacher explanations and a crisp memory \`tips\`.
4. CREATIVE QUESTIONS (সৃজনশীল প্রশ্নাবলি - CQ):
   - Provide an authentic, mathematically consistent stimulus (\`stimulus\` / উদ্দীপক).
   - Strict 4-tier sub-questions matching the stimulus/chapter:
     * ক: জ্ঞানমূলক (Knowledge - 1 mark — crisp 1-sentence textbook answer)
     * খ: অনুধাবনমূলক (Comprehension - 2 marks — 2-paragraph conceptual answer)
     * গ: প্রয়োগমূলক (Application - 3 marks — step-by-step formula & calculation using stimulus values)
     * ঘ: উচ্চতর দক্ষতামূলক (Higher Ability - 4 marks — complete logical comparison/proof/decision verified mathematically!)
   - VERIFY every CQ proof/calculation matches the question & stimulus values with zero contradictions!
5. NUMERAL & MATH REQUIREMENT: Use clean LaTeX (\`$...$\`) for formulas, and ALWAYS use standard English/Arabic numerals (1, 2, 3, 2024, 25, 75). NEVER output Bengali numerals (০, ১, ২, ৩).

Return ONLY a raw JSON object with this exact structure:
{
  "testPaper": {
    "title": "মাধ্যমিক স্কুল সার্টিফিকেট পরীক্ষা 2025 — টেস্ট পেপার ও সুপার সাজেশন",
    "subjectName": "${subject}",
    "subjectCode": "${subjectCode || "136"}",
    "boardName": "${board && board !== 'all' ? board : 'সকল শিক্ষা বোর্ড (সুপার সাজেশন)'}",
    "year": "${year || '2024-2025'}",
    "paperType": "${paperType}",
    "mcqTime": "25 মিনিট",
    "mcqMarks": ${mcqCount},
    "cqTime": "2 ঘণ্টা 35 মিনিট",
    "cqMarks": ${cqCount * 10},
    "totalMarks": ${mcqCount + (cqCount * 10)},
    "instructions": [
      "সরবরাহকৃত বহুনির্বাচনি অভীক্ষার উত্তরপত্রে প্রশ্নের ক্রমিক নম্বরের বিপরীতে প্রদত্ত বর্ণসংবলিত বৃত্তটি বল পয়েন্ট কলম দ্বারা সম্পূর্ণ ভরাট করো। প্রতিটি প্রশ্নের মান 1।",
      "সৃজনশীল অংশে উদ্দীপকটি মনোযোগ সহকারে পড়ে সংশ্লিষ্ট প্রশ্নগুলোর যথাযথ উত্তর দাও।",
      "ক্যালকুলেটর ব্যবহার বিধিসম্মত। খসড়া করার জন্য অতিরিক্ত কাগজ দেওয়া হবে না।"
    ]
  },
  "questions": [
    {
      "id": "1",
      "question": "বাস্তব বোর্ড প্রশ্ন বাংলায়...",
      "options": ["ক. অপশন 1", "খ. অপশন 2", "গ. অপশন 3", "ঘ. অপশন 4"],
      "correctAnswer": "ক. অপশন 1",
      "explanation": "ধাপে ধাপে সহজ সমাধান...",
      "tips": "মনে রাখার শর্টকাট টেকনিক...",
      "isBoardQuestion": true,
      "boardInfo": "ঢাকা বোর্ড 2024, রাজশাহী বোর্ড 2022",
      "frequencyTag": "3 বার রিপিটেড (Super Suggestion)"
    }
  ],
  "creativeQuestions": [
    {
      "id": "cq-1",
      "stimulus": "বাস্তবমুখী নির্ভুল উদ্দীপক...",
      "boardInfo": "ঢাকা বোর্ড 2023, চট্টগ্রাম বোর্ড 22",
      "frequencyTag": "99% কমন সৃজনশীল",
      "chapter": "অধ্যায়ের নাম",
      "subQuestions": [
        { "part": "ক", "type": "জ্ঞানমূলক", "question": "জ্ঞানমূলক প্রশ্ন...", "marks": 1, "answer": "নির্ভুল উত্তর..." },
        { "part": "খ", "type": "অনুধাবনমূলক", "question": "অনুধাবনমূলক প্রশ্ন...", "marks": 2, "answer": "নির্ভুল উত্তর..." },
        { "part": "গ", "type": "প্রয়োগমূলক", "question": "প্রয়োগমূলক প্রশ্ন...", "marks": 3, "answer": "ধাপে ধাপে সমাধান..." },
        { "part": "ঘ", "type": "উচ্চতর দক্ষতামূলক", "question": "উচ্চতর দক্ষতামূলক প্রশ্ন...", "marks": 4, "answer": "যৌক্তিক বিশ্লেষণ..." }
      ]
    }
  ]
}
Generate exactly ${mcqCount} MCQs in \`questions\` and ${cqCount} Creative Questions in \`creativeQuestions\`.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.2,
        }
      });

      let data: any = {};
      try {
        data = JSON.parse(response.text || '{}');
      } catch (e) {
        data = {};
      }

      if (Array.isArray(data)) {
        data = {
          questions: data,
          creativeQuestions: [],
          testPaper: {
            title: `মাধ্যমিক স্কুল সার্টিফিকেট পরীক্ষা — ${subject}`,
            subjectName: subject,
            subjectCode: subjectCode || "100",
            boardName: board || "সকল শিক্ষা বোর্ড",
            year: year || "2024",
            paperType: "mcq",
            mcqTime: "25 মিনিট",
            mcqMarks: data.length,
            cqTime: "",
            cqMarks: 0,
            totalMarks: data.length,
            instructions: [
              "সরবরাহকৃত বহুনির্বাচনি অভীক্ষার উত্তরপত্রে প্রশ্নের ক্রমিক নম্বরের বিপরীতে সঠিক বৃত্ত ভরাট করো।"
            ]
          }
        };
      }

      // Ensure questions array exists
      if (!data.questions) {
        data.questions = [];
      }
      if (!data.creativeQuestions) {
        data.creativeQuestions = [];
      }

      res.json(data);
    });
  });

  // Digital Study Guide Generator (Chapter-wise Authentic NCTB Notes & Q&A)
  app.post("/api/guide", async (req, res) => {
    await runWithKeyRotation(res, async (ai) => {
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
3. Math & Science: Use LaTeX inline \`$...$\` for formulas, symbols, and equations (e.g., \`$F = ma$\`, \`$H_2SO_4$\`).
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

Generate 4 \`vviTopics\`, 4-5 \`keyPoints\`, 4-5 \`formulasOrRules\`, 3 \`commonMistakes\`, 6 \`knowledgeQuestions\`, 4 \`comprehensionQuestions\`, 3 \`mcqTricks\`, and 8 \`practiceMcqs\` following authentic Bangladesh SSC Board MCQ types (include 2-3 বহুপদী সমাপ্তিসূচক i, ii, iii questions and 5-6 direct conceptual/math MCQs). VERIFY all math & facts and ensure \`correctAnswer\` matches one of the 4 \`options\` character-for-character!`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.25,
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json(parsed);
    });
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Serve production build only when NODE_ENV is production and dist exists
  const fs = await import("fs");
  const distPath = path.join(process.cwd(), "dist");
  const distIndexExists = fs.existsSync(path.join(distPath, "index.html"));
  const isProduction = process.env.NODE_ENV === "production";

  if (isProduction && distIndexExists) {
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 SSC Tutor AI Production Server running at http://localhost:${PORT}`);
    });
  } else {
    const http = await import("http");
    const server = http.createServer(app);
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { server } },
      appType: "spa",
    });
    app.use(vite.middlewares);
    server.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 SSC Tutor AI Dev Server with live HMR running on http://localhost:${PORT}`);
    });
  }
}

startServer().catch(console.error);

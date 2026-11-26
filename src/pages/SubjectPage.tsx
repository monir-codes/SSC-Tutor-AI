import { useParams, Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  BookmarkPlus,
  CheckCircle2,
  Circle,
  FileText,
  Download,
  Printer,
  Bot,
  BrainCircuit,
  Sparkles,
  Loader2,
  RotateCcw,
  Lightbulb,
  Calculator,
  Award,
  ExternalLink,
  Search,
  ChevronRight,
  Landmark,
  ShieldAlert,
  Lock,
  Trophy,
  Clock,
  XCircle,
  AlertTriangle,
  Flame,
  BarChart3,
} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { toCanvas } from "html-to-image";
import { jsPDF } from "jspdf";
import { toast } from "sonner";
import { useUserStore } from "@/store/userStore";
import { SEO } from "@/components/SEO";
import { cn } from "@/lib/utils";
import { isOptionMatch, CURATED_BOARD_PAPERS } from "@/lib/sscBoardData";
import { MathText } from "@/components/ui/MathText";

const EXAM_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes cooldown after taking chapter exam

interface SubjectEntry {
  name: string;
  code: string;
  chapters: string[];
}

const subjectsData: Record<string, SubjectEntry> = {
  physics: {
    name: "Physics (পদার্থবিজ্ঞান)",
    code: "136",
    chapters: [
      "ভৌত রাশি ও পরিমাপ",
      "গতি",
      "বল",
      "কাজ, ক্ষমতা ও শক্তি",
      "পদার্থের অবস্থা ও চাপ",
      "বস্তুর উপর তাপের প্রভাব",
      "তরঙ্গ ও শব্দ",
      "আলোর প্রতিফলন",
      "আলোর প্রতিসরণ",
      "স্থির তড়িৎ",
      "চল তড়িৎ",
      "বিদ্যুতের চৌম্বক ক্রিয়া",
      "আধুনিক পদার্থবিজ্ঞান ও ইলেকট্রনিক্স",
      "জীবন বাঁচাতে পদার্থবিজ্ঞান",
    ],
  },
  chemistry: {
    name: "Chemistry (রসায়ন)",
    code: "137",
    chapters: [
      "রসায়নের ধারণা",
      "পদার্থের অবস্থা",
      "পদার্থের গঠন",
      "পর্যায় সারণি",
      "রাসায়নিক বন্ধন",
      "মোলের ধারণা ও রাসায়নিক গণনা",
      "রাসায়নিক বিক্রিয়া",
      "রসায়ন ও শক্তি",
      "এসিড-ক্ষারক সমতা",
      "খনিজ সম্পদ: ধাতু-অধাতু",
      "খনিজ সম্পদ: জীবাশ্ম",
      "আমাদের জীবনে রসায়ন",
    ],
  },
  biology: {
    name: "Biology (জীববিজ্ঞান)",
    code: "138",
    chapters: [
      "জীবন পাঠ",
      "জীবকোষ ও টিস্যু",
      "কোষ বিভাজন",
      "জীবনীশক্তি",
      "খাদ্য, পুষ্টি এবং পরিপাক",
      "জীবে পরিবহন",
      "গ্যাসীয় বিনিময়",
      "রেচন প্রক্রিয়া",
      "দৃঢ়তা প্রদান ও চলন",
      "সমন্বয়",
      "জীবের প্রজনন",
      "জীবের বংশগতি ও বিবর্তন",
      "জীবের পরিবেশ",
      "জীবপ্রযুক্তি",
    ],
  },
  "higher-math": {
    name: "Higher Math (উচ্চতর গণিত)",
    code: "126",
    chapters: [
      "সেট ও ফাংশন",
      "বীজগণিতীয় রাশি",
      "জ্যামিতি",
      "জ্যামিতিক অঙ্কন",
      "সমীকরণ",
      "অসমতা",
      "অসীম ধারা",
      "ত্রিকোণমিতি",
      "সূচকীয় ও লগারিদমীয় ফাংশন",
      "দ্বিপদী বিস্তৃতি",
      "স্থানাঙ্ক জ্যামিতি",
      "সমতলীয় ভেক্টর",
      "ঘন জ্যামিতি",
      "সম্ভাবনা",
    ],
  },
  bangla: {
    name: "Bangla (বাংলা 1ম ও 2য় পত্র)",
    code: "101",
    chapters: [
      "গদ্যাংশ: সুভা ও বইপড়া",
      "গদ্যাংশ: অভাগীর স্বর্গ ও পল্লীসাহিত্য",
      "গদ্যাংশ: আম-আঁটির ভেঁপু ও মানুষ মুহম্মদ (স.)",
      "গদ্যাংশ: নিমগাছ ও শিক্ষা ও মনুষ্যত্ব",
      "গদ্যাংশ: প্রবাস বন্ধু, মমতাদি ও একাত্তরের দিনগুলি",
      "গদ্যাংশ: সাহিত্যের রূপ ও রীতি",
      "পদ্যাংশ: বঙ্গবাণী ও কপোতাক্ষ নদ",
      "পদ্যাংশ: জীবন-সঙ্গীত ও জুতা-আবিষ্কার",
      "পদ্যাংশ: ঝর্ণার গান, মানুষ ও সেইদিন এই মাঠ",
      "পদ্যাংশ: পল্লিজননী, আশা ও আমি কোনো আগন্তুক নই",
      "পদ্যাংশ: তোমাকে পাওয়ার জন্যে হে স্বাধীনতা ও আমার পরিচয়",
      "পদ্যাংশ: স্বাধীনতা, এই শব্দটি কীভাবে আমাদের হলো",
      "সহপাঠ: উপন্যাস — কাকতাড়ুয়া",
      "সহপাঠ: নাটক — বহিপীর",
      "বাংলা ব্যাকরণ: ধ্বনি, বর্ণ, সন্ধি ও সমাস",
      "বাংলা ব্যাকরণ: উপসর্গ, প্রকৃতি-প্রত্যয়, কারক ও বিভক্তি",
      "বাংলা ব্যাকরণ: বাক্য, বাচ্য, উক্তি ও বিরাম চিহ্ন",
      "নির্মিতি: অনুচ্ছেদ, ভাবসম্প্রসারণ, পত্র ও প্রতিবেদন",
      "নির্মিতি: প্রবন্ধ রচনা ও সারাংশ-সারমর্ম",
    ],
  },
  english: {
    name: "English (ইংরেজি 1ম ও 2য় পত্র)",
    code: "107",
    chapters: [
      "English 1st Paper: Seen Passage & Comprehension (Units 1–14)",
      "English 1st Paper: Information Transfer & Summarizing",
      "English 1st Paper: Matching & Rearranging Sentences",
      "English 1st Paper: Paragraph, Completing Story & Graph/Chart",
      "English 1st Paper: Informal Letter, Email & Dialogue",
      "English 2nd Paper: Gap Filling (With Clues & Without Clues)",
      "English 2nd Paper: Right Form of Verbs & Tense",
      "English 2nd Paper: Narration (Direct & Indirect Speech)",
      "English 2nd Paper: Changing Sentences (Transformation)",
      "English 2nd Paper: Completing Sentences & Connectors",
      "English 2nd Paper: Suffix-Prefix, Tag Questions & Punctuation",
      "English 2nd Paper: CV with Cover Letter, Formal Letter & Composition",
    ],
  },
  math: {
    name: "General Math (সাধারণ গণিত)",
    code: "109",
    chapters: [
      "বাস্তব সংখ্যা",
      "সেট ও ফাংশন",
      "বীজগাণিতিক রাশি",
      "সূচক ও লগারিদম",
      "এক চলকবিশিষ্ট সমীকরণ",
      "রেখা, কোণ ও ত্রিভুজ",
      "ব্যবহারিক জ্যামিতি",
      "বৃত্ত",
      "ত্রিকোণমিতিক অনুপাত",
      "দূরত্ব ও উচ্চতা",
      "বীজগাণিতিক অনুপাত ও সমানুপাত",
      "দুই চলকবিশিষ্ট সরল সহসমীকরণ",
      "সসীম ধারা",
      "অনুপাত, সদৃশতা ও প্রতিসমতা",
      "ক্ষেত্রফল সম্পর্কিত উপপাদ্য ও সম্পাদ্য",
      "পরিমিতি",
      "পরিসংখ্যান",
    ],
  },
  ict: {
    name: "ICT (তথ্য ও যোগাযোগ প্রযুক্তি)",
    code: "154",
    chapters: [
      "তথ্য ও যোগাযোগ প্রযুক্তি এবং আমাদের বাংলাদেশ",
      "কম্পিউটার ও কম্পিউটার ব্যবহারকারীর নিরাপত্তা",
      "আমার শিক্ষায় ইন্টারনেট",
      "আমার লেখালেখি ও হিসাব",
      "মাল্টিমিডিয়া ও গ্রাফিক্স",
      "ডেটাবেজ এর ব্যবহার",
    ],
  },
  history: {
    name: "History (ইতিহাস)",
    code: "153",
    chapters: [
      "ইতিহাস পরিচিতি",
      "বিশ্বসভ্যতা",
      "প্রাচীন বাংলার জনপদ",
      "প্রাচীন বাংলার রাজনৈতিক ইতিহাস",
      "প্রাচীন বাংলার আর্থ-সামাজিক ও সাংস্কৃতিক ইতিহাস",
      "মধ্যযুগের বাংলা",
      "মধ্যযুগের বাংলার আর্থ-সামাজিক ইতিহাস",
      "বাংলায় ইংরেজ শাসনের সূচনা",
      "ইংরেজ শাসন আমলে বাংলায় প্রতিরোধ",
      "ইংরেজ শাসন আমলে বাংলার স্বাধিকার আন্দোলন",
      "ভাষা আন্দোলন ও পরবর্তী ঘটনাপ্রবাহ",
      "সামরিক শাসন ও স্বাধিকার আন্দোলন",
      "সত্তরের নির্বাচন ও মুক্তিযুদ্ধ",
      "বঙ্গবন্ধু শেখ মুজিবুর রহমানের শাসনকাল",
      "সামরিক শাসন ও পরবর্তী ঘটনাবলি",
    ],
  },
  geography: {
    name: "Geography (ভূগোল)",
    code: "110",
    chapters: [
      "ভূগোল ও পরিবেশ",
      "মহাবিশ্ব ও আমাদের পৃথিবী",
      "মানচিত্র পঠন ও ব্যবহার",
      "পৃথিবীর অভ্যন্তরীণ ও বাহ্যিক গঠন",
      "বায়ুমণ্ডল",
      "বারিমণ্ডল",
      "জনসংখ্যা",
      "মানব বসতি",
      "সম্পদ ও অর্থনৈতিক কার্যাবলি",
      "বাংলাদেশের ভৌগোলিক বিবরণ",
      "বাংলাদেশের সম্পদ ও শিল্প",
      "বাংলাদেশের যোগাযোগ ব্যবস্থা ও বাণিজ্য",
      "বাংলাদেশের উন্নয়ন কর্মকাণ্ড",
      "প্রাকৃতিক দুর্যোগ",
      "টেকসই উন্নয়ন অভীষ্ট (SDG)",
    ],
  },
  civics: {
    name: "Civics (পৌরনীতি)",
    code: "140",
    chapters: [
      "পৌরনীতি ও নাগরিকতা",
      "নাগরিক ও নাগরিকতা",
      "আইন, স্বাধীনতা ও সাম্য",
      "রাষ্ট্র ও সরকার ব্যবস্থা",
      "সংবিধান",
      "বাংলাদেশের সরকার ব্যবস্থা",
      "গণতন্ত্রে রাজনৈতিক দল ও নির্বাচন",
      "বাংলাদেশের স্থানীয় সরকার ব্যবস্থা",
      "নাগরিক সমস্যা ও আমাদের করণীয়",
      "স্বাধীন বাংলাদেশের অভ্যুদয়ে নাগরিক চেতনা",
      "বাংলাদেশ ও আন্তর্জাতিক সংগঠন",
    ],
  },
  economics: {
    name: "Economics (অর্থনীতি)",
    code: "141",
    chapters: [
      "অর্থনীতির পরিচয়",
      "অর্থনীতির গুরুত্বপূর্ণ ধারণাসমূহ",
      "উপযোগ, চাহিদা, জোগান ও ভারসাম্য",
      "উৎপাদন ও সংগঠন",
      "বাজার",
      "জাতীয় আয় ও এর পরিমাপ",
      "অর্থ ও ব্যাংক ব্যবস্থা",
      "বাংলাদেশের অর্থনীতি",
      "বাংলাদেশের গুরুত্বপূর্ণ অর্থনৈতিক প্রসঙ্গ",
      "বাংলাদেশ সরকারের অর্থ ব্যবস্থা",
    ],
  },
  religion: {
    name: "Religion (ধর্ম ও নৈতিক শিক্ষা)",
    code: "111",
    chapters: ["আকাইদ ও নৈতিক জীবন", "শরিয়তের উৎস", "ইবাদত", "আখলাক", "আদর্শ জীবনচরিত"],
  },
  accounting: {
    name: "Accounting (হিসাববিজ্ঞান)",
    code: "146",
    chapters: [
      "হিসাববিজ্ঞান পরিচিতি",
      "লেনদেন",
      "দুতরফা দাখিলা পদ্ধতি",
      "মূলধন ও মুনাফাজাতীয় লেনদেন",
      "হিসাব",
      "জাবেদা",
      "খতিয়ান",
      "নগদান বই",
      "রেওয়ামিল",
      "আর্থিক অবস্থার বিবরণী",
      "পণ্যের ক্রয়মূল্য, উৎপাদন ব্যয় ও বিক্রয়মূল্য",
      "পারিবারিক উদ্যোগের হিসাব",
    ],
  },
  finance: {
    name: "Finance & Banking (ফিন্যান্স ও ব্যাংকিং)",
    code: "152",
    chapters: [
      "অর্থায়ন ও ব্যবসায় অর্থায়ন",
      "অর্থায়নের উৎস",
      "অর্থের সময়মূল্য",
      "ঝুঁকি ও অনিশ্চয়তা",
      "মূলধনি আয়-ব্যয় প্রাক্কলন",
      "মূলধন ব্যয়",
      "শেয়ার, বন্ড ও ডিবেঞ্চার",
      "মুদ্রা, ব্যাংক ও ব্যাংকিং",
      "ব্যাংকিং ব্যবসায় ও তার ধরন",
      "বাণিজ্যিক ব্যাংক ও তার পরিচিতি",
      "ব্যাংকের আমানত",
      "ব্যাংক ও গ্রাহক",
      "কেন্দ্রীয় ব্যাংক",
    ],
  },
  entrepreneurship: {
    name: "Business Entrepreneurship (ব্যবসায় উদ্যোগ)",
    code: "143",
    chapters: [
      "ব্যবসায় পরিচিতি",
      "ব্যবসায় উদ্যোগ ও উদ্যোক্তা",
      "আত্মকর্মসংস্থান",
      "মালিকানার ভিত্তিতে ব্যবসায়",
      "ব্যবসায়ের আইনগত দিক",
      "ব্যবসায় পরিকল্পনা",
      "বাংলাদেশের শিল্প",
      "ব্যবসায়ের ব্যবস্থাপনা",
      "বিপণন",
      "উদ্যোক্তা উন্নয়নে সহায়ক সেবা",
      "ব্যবসায় নৈতিকতা ও সামাজিক দায়বদ্ধতা",
      "সফল উদ্যোক্তাদের জীবনী পাঠ",
    ],
  },
};

interface ChapterMCQ {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

interface ChapterGuideData {
  chapterTitle: string;
  subjectName: string;
  vviTopics?: { topic: string; priority: string; mustKnow: string }[];
  overview: string;
  keyPoints: { title: string; explanation: string }[];
  formulasOrRules: string[];
  commonMistakes?: string[];
  knowledgeQuestions: { q: string; a: string; boardHint?: string }[];
  comprehensionQuestions: { q: string; a: string; boardHint?: string }[];
  cqStrategy: string;
  mcqTricks: string[];
  practiceMcqs?: ChapterMCQ[];
}

export function SubjectPage() {
  const { subjectId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const subject = subjectsData[subjectId || ""];

  const {
    addRecentActivity,
    addBookmark,
    bookmarks,
    completedChapters = {},
    chapterMastery = {},
    toggleChapterComplete,
    recordChapterExamResult,
  } = useUserStore();

  const url = `/subjects/${subjectId}`;
  const isBookmarked = bookmarks.some((b) => b.url === url);

  const initialChapter = searchParams.get("chapter");
  const [selectedChapter, setSelectedChapter] = useState<string | null>(initialChapter);
  const [chapterSearch, setChapterSearch] = useState("");
  const [guideData, setGuideData] = useState<ChapterGuideData | null>(null);
  const [isLoadingGuide, setIsLoadingGuide] = useState(false);
  const [guideLoadAttempt, setGuideLoadAttempt] = useState(1);
  const [isFallbackGuide, setIsFallbackGuide] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "notes" | "qa" | "tips">("all");
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  // Locked Focus Chapter Mastery Exam State
  const [isExamOpen, setIsExamOpen] = useState(false);
  const [examQuestions, setExamQuestions] = useState<ChapterMCQ[]>([]);
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examStartTime, setExamStartTime] = useState<number>(0);
  const [examTimeElapsed, setExamTimeElapsed] = useState<number>(0);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const guidePrintRef = useRef<HTMLDivElement>(null);
  const guidePdfSheetRef = useRef<HTMLDivElement>(null);
  const guideAbortRef = useRef<AbortController | null>(null);
  const guideReqTokenRef = useRef<number>(0);

  useEffect(() => {
    if (subject) {
      addRecentActivity({
        type: "subject",
        title: subject.name,
        url: url,
      });
    }
  }, [subjectId, subject, addRecentActivity, url]);

  // Strict Back-Button & Tab-Close Lock while Exam is Active & Unsubmitted
  useEffect(() => {
    if (!isExamOpen || examSubmitted) return;

    window.history.pushState({ lockedChapterExam: true }, "");

    const handlePopState = () => {
      window.history.pushState({ lockedChapterExam: true }, "");
      toast.warning("🔒 পরীক্ষা চলমান! উত্তর জমা (Submit) বা বাতিল (Cancel) না করে পেছনে যাওয়া যাবে না।");
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("beforeunload", handleBeforeUnload);
    document.body.style.overflow = "hidden";

    const timer = setInterval(() => {
      setExamTimeElapsed((prev) => prev + 1);
    }, 1000);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.body.style.overflow = "unset";
      clearInterval(timer);
    };
  }, [isExamOpen, examSubmitted]);

  // Keep body locked on result screen too until user explicitly closes
  useEffect(() => {
    if (isExamOpen && examSubmitted) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "unset";
      };
    }
  }, [isExamOpen, examSubmitted]);

  const getCacheKey = (subId: string, chap: string) => `ssc_guide_v2_${subId}_${chap}`;

  const buildResilientFallbackGuide = (
    subId: string,
    subObj: SubjectEntry,
    chapterName: string
  ): ChapterGuideData => {
    const curated = CURATED_BOARD_PAPERS[subId];
    const sampleMcqs: ChapterMCQ[] = (curated?.questions || []).slice(0, 6).map((q, idx) => ({
      id: q.id || `fb-mcq-${idx + 1}`,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
    }));

    if (sampleMcqs.length === 0) {
      sampleMcqs.push(
        {
          id: "fb-gen-1",
          question: `${chapterName} অধ্যায়ে সৃজনশীল (ক) ও (খ) অংশের মোট নম্বর কত?`,
          options: ["ক. 3 নম্বর", "খ. 4 নম্বর", "গ. 5 নম্বর", "ঘ. 7 নম্বর"],
          correctAnswer: "ক. 3 নম্বর",
          explanation: "প্রতিটি সৃজনশীল প্রশ্নে ক (জ্ঞানমূলক) = 1 নম্বর এবং খ (অনুধাবনমূলক) = 2 নম্বর; মোট 3 নম্বর।",
        },
        {
          id: "fb-gen-2",
          question: `NCTB বোর্ড নিয়ম অনুযায়ী সৃজনশীল (খ) অনুধাবনমূলক প্রশ্ন কয়টি প্যারায় লেখা উত্তম?`,
          options: ["ক. 1 প্যারায়", "খ. 2 প্যারায়", "গ. 4 প্যারায়", "ঘ. প্যারা ছাড়া"],
          correctAnswer: "খ. 2 প্যারায়",
          explanation: "প্রথম প্যারায় মূল উত্তর (1 নম্বর) ও দ্বিতীয় প্যারায় প্রাসঙ্গিক ব্যাখ্যা (1 নম্বর) দিলে পূর্ণ 2 নম্বর নিশ্চিত হয়।",
        },
        {
          id: "fb-gen-3",
          question: `${subObj.name}-এর "${chapterName}" অধ্যায় থেকে সৃজনশীল (গ) প্রয়োগমূলক প্রশ্নে কত নম্বর থাকে?`,
          options: ["ক. 1 নম্বর", "খ. 2 নম্বর", "গ. 3 নম্বর", "ঘ. 4 নম্বর"],
          correctAnswer: "গ. 3 নম্বর",
          explanation: "বোর্ড মানবণ্টন অনুযায়ী প্রতিটি সৃজনশীলের গ অংশে 3 নম্বর এবং ঘ অংশে 4 নম্বর বরাদ্দ থাকে।",
        },
        {
          id: "fb-gen-4",
          question: `পরীক্ষায় A+ নিশ্চিত করতে প্রতিটি অধ্যায়ের কোন অংশে সবচেয়ে বেশি গুরুত্ব দেওয়া উচিত?`,
          options: [
            "ক. শুধু মুখস্থ রচনা পড়া",
            "খ. মূল বইয়ের সংজ্ঞা, সূত্র ও বিগত বোর্ড প্রশ্ন অনুশীলন",
            "গ. শুধু MCQ পড়া",
            "ঘ. অনুশীলনী বাদ দেওয়া",
          ],
          correctAnswer: "খ. মূল বইয়ের সংজ্ঞা, সূত্র ও বিগত বোর্ড প্রশ্ন অনুশীলন",
          explanation: "মূল পাঠ্যবইয়ের সংজ্ঞা, সূত্র ও বিগত বোর্ডের কমন প্রশ্ন আয়ত্ত করলে 90%+ নম্বর নিশ্চিত হয়।",
        }
      );
    }

    const knowledgeFromCurated = (curated?.creativeQuestions || [])
      .slice(0, 3)
      .map((cq) => {
        const ka = cq.subQuestions.find((sq) => sq.part === "ক");
        return ka
          ? { q: ka.question, a: ka.answer, boardHint: cq.boardInfo || "SSC Board" }
          : null;
      })
      .filter(Boolean) as { q: string; a: string; boardHint?: string }[];

    const compFromCurated = (curated?.creativeQuestions || [])
      .slice(0, 2)
      .map((cq) => {
        const kha = cq.subQuestions.find((sq) => sq.part === "খ");
        return kha
          ? { q: kha.question, a: kha.answer, boardHint: cq.boardInfo || "SSC Board" }
          : null;
      })
      .filter(Boolean) as { q: string; a: string; boardHint?: string }[];

    return {
      chapterTitle: chapterName,
      subjectName: subObj.name,
      vviTopics: [
        {
          topic: `${chapterName} — মূল সংজ্ঞা ও জ্ঞানমূলক অংশ`,
          priority: "★★★ 100% V.V.I",
          mustKnow: "পাঠ্যবইয়ের প্রতিটি বোল্ড করা সংজ্ঞা, একক ও মূল ধারণা হুবহু মুখস্থ রাখো (ক-নম্বরের 1 মার্ক নিশ্চিত করতে)।",
        },
        {
          topic: "বোর্ড পরীক্ষা-নির্ভর প্রয়োগ ও বিশ্লেষণমূলক কাঠামো",
          priority: "★★★ 99% কমন",
          mustKnow: "বিগত 2018–2024 বোর্ড প্রশ্নে এই অধ্যায় থেকে বারবার আসা সূত্র ও উদ্দীপকের ধরন অনুশীলন করো।",
        },
      ],
      overview: `"${chapterName}" অধ্যায়টি ${subObj.name} (Code ${subObj.code})-এর বোর্ড পরীক্ষার জন্য অত্যন্ত গুরুত্বপূর্ণ। মূল NCTB পাঠ্যবইয়ের মৌলিক ধারণা, সূত্র/নিয়মাবলি ও বোর্ডের বিগত প্রশ্নাবলি ধাপে ধাপে অনুশীলন করলে পূর্ণ নম্বর তোলা খুবই সহজ।\n\nএখনই অধ্যায়ের মূল বই ও টেস্ট পেপারের সাথে মিলিয়ে পড়ো এবং উন্নত AI নোট আনতে উপরের রিফ্রেশ বাটনে ক্লিক করতে পারো।`,
      keyPoints: [
        {
          title: "1. মূল পাঠ্যবইয়ের সংজ্ঞা ও পরিভাষা",
          explanation: `"${chapterName}" অধ্যায়ের শুরুতে দেওয়া প্রতিটি মূল সংজ্ঞা ও বৈশিষ্ট্য স্পষ্টভাবে বুঝে পড়ো, কারণ বহুনির্বাচনি ও ক-অংশে এগুলো সরাসরি আসে।`,
        },
        {
          title: "2. ধাপে ধাপে সমাধান কৌশল",
          explanation: "প্রয়োগমূলক (গ) ও উচ্চতর দক্ষতামূলক (ঘ) প্রশ্নে প্রদত্ত তথ্য (Given Data), প্রাসঙ্গিক সূত্র/যুক্তি এবং একক উল্লেখ করে গুছিয়ে লিখবে।",
        },
      ],
      formulasOrRules: [
        "সৃজনশীল প্রশ্নের ক-অংশ: 1-2 বাক্যে সরাসরি নিখুঁত উত্তর (1 নম্বর)।",
        "সৃজনশীল প্রশ্নের খ-অংশ: 2 প্যারায় মূল বক্তব্য + কারণ ব্যাখ্যা (2 নম্বর)।",
        "সৃজনশীল প্রশ্নের গ ও ঘ-অংশ: প্রদত্ত মান ও মূল নিয়ম প্রয়োগ করে ধাপে ধাপে সিদ্ধান্ত (3+4 = 7 নম্বর)।",
      ],
      commonMistakes: [
        "সূত্র লেখার পর প্রদত্ত রাশির সঠিক একক (Unit) বা চলকের মান উল্লেখ না করা।",
        "ক ও খ-অংশে অপ্রয়োজনীয় বড় প্যারা লিখে সময় নষ্ট করা।",
      ],
      knowledgeQuestions:
        knowledgeFromCurated.length > 0
          ? knowledgeFromCurated
          : [
              {
                q: `${chapterName} অধ্যায়ের মূল পাঠ্যবিষয় পরীক্ষার খাতায় কীভাবে উপস্থাপন করা উচিত?`,
                a: "পাঠ্যবইয়ের সংজ্ঞা ও মূল শব্দ ব্যবহার করে 1-2 স্পষ্ট বাক্যে সরাসরি উত্তর লেখা উচিত।",
                boardHint: "NCTB Standard",
              },
            ],
      comprehensionQuestions:
        compFromCurated.length > 0
          ? compFromCurated
          : [
              {
                q: `সৃজনশীল (খ) অংশে পূর্ণ 2 নম্বর পাওয়ার সঠিক নিয়ম ব্যাখ্যা করো।`,
                a: "প্রথম প্যারায় সরাসরি 1 বাক্যে জ্ঞানমূলক মূল উত্তর লিখতে হবে।\n\nদ্বিতীয় প্যারায় কারণ, উদাহরণ বা যুক্তিসহ সংক্ষেপে 3-4 লাইনে বিষয়টি ব্যাখ্যা করতে হবে।",
                boardHint: "SSC Board Standard",
              },
            ],
      cqStrategy:
        "উদ্দীপকটি মনোযোগ দিয়ে পড়ে প্রদত্ত তথ্য আলাদা করো। গ-অংশে সরাসরি সূত্র/তত্ত্ব প্রয়োগ করো এবং ঘ-অংশে তুলনামূলক বিশ্লেষণ ও সুস্পষ্ট চূড়ান্ত সিদ্ধান্ত দাও।",
      mcqTricks: [
        "বহুপদী (i, ii, iii) MCQ প্রশ্নে আগে নিশ্চিত ভুল বিবৃতিটি বাদ দিলে সঠিক উত্তর দ্রুত মিলে যায়।",
        "বোর্ড পরীক্ষায় একক ও শর্তের ছোট পরিবর্তন খুব খেয়াল রাখো।",
      ],
      practiceMcqs: sampleMcqs,
    };
  };

  const loadChapterGuide = async (chapterName: string, forceRefresh = false) => {
    if (!subject || !subjectId) return;

    // Cancel any previous in-flight retry loop cleanly
    if (guideAbortRef.current) {
      guideAbortRef.current.abort();
    }
    const reqToken = ++guideReqTokenRef.current;

    setSelectedChapter(chapterName);
    setSearchParams({ chapter: chapterName }, { replace: true });
    setIsFallbackGuide(false);

    const cacheKey = getCacheKey(subjectId, chapterName);
    if (!forceRefresh) {
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          setGuideData(JSON.parse(cached));
          setIsLoadingGuide(false);
          return;
        }
      } catch {}
    }

    setIsLoadingGuide(true);
    setGuideLoadAttempt(1);
    setGuideData(null);

    const MAX_ATTEMPTS = 6;
    const retryDelays = [1200, 2000, 3000, 4000, 5000];

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      if (guideReqTokenRef.current !== reqToken) return;
      setGuideLoadAttempt(attempt);

      const controller = new AbortController();
      guideAbortRef.current = controller;
      const timeoutId = setTimeout(() => controller.abort(), 24000);

      try {
        const response = await fetch("/api/guide", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            subject: subject.name,
            subjectCode: subject.code,
            chapter: chapterName,
          }),
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data: ChapterGuideData = await response.json();
        if (guideReqTokenRef.current !== reqToken) return;

        if (!data || (!data.overview && (!data.keyPoints || data.keyPoints.length === 0))) {
          throw new Error("Incomplete response");
        }

        setGuideData(data);
        setIsFallbackGuide(false);
        setIsLoadingGuide(false);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(data));
        } catch {}
        return;
      } catch (err: any) {
        clearTimeout(timeoutId);
        // Stop quietly if user switched to another chapter or component unmounted
        if (guideReqTokenRef.current !== reqToken) return;

        if (attempt < MAX_ATTEMPTS) {
          const waitMs = retryDelays[attempt - 1] || 3000;
          await new Promise((resolve) => setTimeout(resolve, waitMs));
        }
      }
    }

    // Never fail with a dead error screen: always provide a structured offline/resilient study guide
    if (guideReqTokenRef.current === reqToken) {
      const fallback = buildResilientFallbackGuide(subjectId, subject, chapterName);
      setGuideData(fallback);
      setIsFallbackGuide(true);
      setIsLoadingGuide(false);
    }
  };

  useEffect(() => {
    if (!subject) return;
    if (initialChapter && subject.chapters.includes(initialChapter)) {
      loadChapterGuide(initialChapter);
    } else if (typeof window !== "undefined" && window.innerWidth >= 1024 && !selectedChapter) {
      loadChapterGuide(subject.chapters[0]);
    }
  }, [subjectId]);

  const handleBookmark = () => {
    if (subject && !isBookmarked) {
      addBookmark({
        type: "subject",
        title: subject.name,
        url: url,
      });
      toast.success("বিষয়টি বুকমার্ক করা হয়েছে!");
    }
  };

  const handleStartLockedExam = async () => {
    if (!guideData || !selectedChapter || !subject) return;

    const existingMastery = chapterMastery[`${subjectId}:${selectedChapter}`];
    if (existingMastery?.lastDate) {
      const elapsed = Date.now() - existingMastery.lastDate;
      if (elapsed < EXAM_COOLDOWN_MS) {
        const remSec = Math.ceil((EXAM_COOLDOWN_MS - elapsed) / 1000);
        const mins = Math.floor(remSec / 60);
        const secs = remSec % 60;
        toast.warning(
          `⏳ ১০ মিনিট কুলডাউন চলছে! এই অধ্যায়ের পরীক্ষা আবার দিতে ${mins}:${secs < 10 ? "0" : ""}${secs} অপেক্ষা করুন।`
        );
        return;
      }
    }

    let mcqs = guideData.practiceMcqs || [];
    if (mcqs.length < 4) {
      // Fallback: fetch chapter MCQs cleanly if older guide lacked practiceMcqs
      const toastId = toast.loading("অধ্যায় মাস্টারি পরীক্ষার প্রশ্ন প্রস্তুত হচ্ছে...");
      try {
        const res = await fetch("/api/practice/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            subject: subject.name,
            chapter: selectedChapter,
            difficulty: "Board Standard",
            questionType: "MCQ",
            count: 8,
          }),
        });
        const data = await res.json();
        if (Array.isArray(data.questions) && data.questions.length > 0) {
          mcqs = data.questions.map((q: any, idx: number) => ({
            id: q.id || `q-${idx}`,
            question: q.text || q.question,
            options: q.options || [],
            correctAnswer: q.correctAnswer,
            explanation: q.explanation || "",
          }));
          toast.dismiss(toastId);
        } else {
          throw new Error("প্রশ্ন পাওয়া যায়নি।");
        }
      } catch {
        toast.error("পরীক্ষার প্রশ্ন লোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।", { id: toastId });
        return;
      }
    }

    setExamQuestions(mcqs);
    setExamAnswers({});
    setExamSubmitted(false);
    setShowCancelConfirm(false);
    setExamStartTime(Date.now());
    setExamTimeElapsed(0);
    setIsExamOpen(true);
  };

  const handleSubmitLockedExam = () => {
    if (!selectedChapter || !subject || !subjectId || examQuestions.length === 0) return;

    const correctCount = examQuestions.filter((q) =>
      isOptionMatch(examAnswers[q.id] || "", q.correctAnswer)
    ).length;
    const total = examQuestions.length;
    const percentage = Math.round((correctCount / total) * 100);
    const timeTaken = Math.max(1, Math.floor((Date.now() - examStartTime) / 1000));

    recordChapterExamResult({
      subjectId,
      subjectName: subject.name,
      chapter: selectedChapter,
      score: correctCount,
      total,
      percentage,
      timeTaken,
    });
    setNowTs(Date.now());

    setExamSubmitted(true);
    if (percentage >= 80) {
      toast.success(`দারুণ! আপনি ${percentage}% পেয়ে এই অধ্যায়টি মাস্টার করেছেন!`);
    } else {
      toast.info(`আপনার স্কোর ${percentage}%। ৮০%+ পেতে ভুল উত্তরগুলো দেখে আরেকবার পরীক্ষা দিন।`);
    }
  };

  const handleCloseLockedExam = () => {
    setIsExamOpen(false);
    setExamSubmitted(false);
    setShowCancelConfirm(false);
  };

  const handleDownloadPDF = async () => {
    if (!guideData || !selectedChapter || !subject) return;
    setIsDownloadingPdf(true);
    const toastId = toast.loading("মার্জিত ও সুন্দর A4 ডিজিটাল গাইড PDF তৈরি হচ্ছে...");

    try {
      // Allow React to mount & layout the dedicated off-screen light-mode A4 sheet
      await new Promise((r) => setTimeout(r, 180));
      const sheet = guidePdfSheetRef.current;
      if (!sheet) {
        throw new Error("Print sheet unavailable");
      }

      const blocks = Array.from(sheet.querySelectorAll<HTMLElement>("[data-pdf-block]"));
      if (blocks.length === 0) {
        throw new Error("No blocks to export");
      }

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
      const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
      const marginX = 12;
      const topMargin = 16;
      const bottomMargin = 15;
      const contentWidth = pageWidth - marginX * 2; // 186mm
      const maxContentY = pageHeight - bottomMargin; // 282mm

      let cursorY = topMargin;

      for (const block of blocks) {
        const canvas = await toCanvas(block, {
          pixelRatio: 2,
          backgroundColor: "#ffffff",
        });

        const imgWidth = contentWidth;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        // If block won't fit on current page and page isn't empty, cleanly start next page (never split mid-card!)
        if (cursorY > topMargin + 1 && cursorY + imgHeight > maxContentY) {
          pdf.addPage();
          cursorY = topMargin;
        }

        const imgData = canvas.toDataURL("image/png");

        // Rare safeguard if a single oversized block exceeds 1 full page
        if (imgHeight > maxContentY - topMargin) {
          let remaining = imgHeight;
          let drawY = cursorY;
          pdf.addImage(imgData, "PNG", marginX, drawY, imgWidth, imgHeight, undefined, "FAST");
          remaining -= maxContentY - drawY;
          while (remaining > 2) {
            pdf.addPage();
            drawY = topMargin - (imgHeight - remaining);
            pdf.addImage(imgData, "PNG", marginX, drawY, imgWidth, imgHeight, undefined, "FAST");
            remaining -= maxContentY - topMargin;
          }
          cursorY = maxContentY;
        } else {
          pdf.addImage(imgData, "PNG", marginX, cursorY, imgWidth, imgHeight, undefined, "FAST");
          cursorY += imgHeight + 3.2; // crisp clean gap between sections/cards
        }
      }

      // Decorate EVERY A4 page with running header, white mask margins, watermark, and page numbers
      const totalPages = pdf.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        pdf.setPage(p);

        // Clean white top & bottom margin masks (in case oversized slice bled slightly)
        pdf.setFillColor(255, 255, 255);
        pdf.rect(0, 0, pageWidth, topMargin - 2, "F");
        pdf.rect(0, maxContentY + 1, pageWidth, bottomMargin - 1, "F");

        // Running Header Bar
        pdf.setDrawColor(226, 232, 240);
        pdf.setLineWidth(0.3);
        pdf.line(marginX, 11.5, pageWidth - marginX, 11.5);

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(8);
        pdf.setTextColor(4, 120, 87);
        pdf.text(`SSC TUTOR AI  •  DIGITAL STUDY GUIDE (CODE ${subject.code})`, marginX, 9.2);

        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(100, 116, 139);
        pdf.text("ssc-tutor-ai.vercel.app", pageWidth - marginX, 9.2, { align: "right" });

        // Running Footer Bar + Website Watermark
        pdf.setDrawColor(226, 232, 240);
        pdf.line(marginX, pageHeight - 11.5, pageWidth - marginX, pageHeight - 11.5);

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(8);
        pdf.setTextColor(100, 116, 139);
        pdf.text("SSC TUTOR AI  •  https://ssc-tutor-ai.vercel.app", marginX, pageHeight - 7);
        pdf.text(`Page ${p} of ${totalPages}`, pageWidth - marginX, pageHeight - 7, { align: "right" });
      }

      const safeFile = `${subjectId}_${selectedChapter}`.replace(/[^\w\u0980-\u09FF]+/g, "_");
      pdf.save(`SSC_Guide_${safeFile}.pdf`);
      toast.success("সুন্দর ও মার্জিত A4 গাইড PDF ডাউনলোড হয়েছে!", { id: toastId });
    } catch (error) {
      console.error("Guide PDF export error:", error);
      toast.error("PDF তৈরি করতে সমস্যা হয়েছে। প্রিন্ট বাটন দিয়ে Save as PDF করতে পারো।", {
        id: toastId,
      });
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  if (!subject) {
    return <div className="p-12 text-center text-xl font-bn">দুঃখিত, এই বিষয়টি পাওয়া যায়নি।</div>;
  }

  const totalChapters = subject.chapters.length;
  const completedCount = subject.chapters.filter((ch) => completedChapters[`${subjectId}:${ch}`]).length;
  const progressPct = Math.round((completedCount / totalChapters) * 100);
  const currentChapterMastery = selectedChapter
    ? chapterMastery[`${subjectId}:${selectedChapter}`]
    : undefined;

  const [nowTs, setNowTs] = useState<number>(() => Date.now());
  const cooldownRemainingSec =
    currentChapterMastery?.lastDate && nowTs - currentChapterMastery.lastDate < EXAM_COOLDOWN_MS
      ? Math.ceil((EXAM_COOLDOWN_MS - (nowTs - currentChapterMastery.lastDate)) / 1000)
      : 0;
  const isCooldownActive = cooldownRemainingSec > 0;

  useEffect(() => {
    if (!isCooldownActive) return;
    const interval = setInterval(() => {
      setNowTs(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [isCooldownActive]);

  const filteredChapters = subject.chapters.filter((ch) =>
    ch.toLowerCase().includes(chapterSearch.toLowerCase())
  );

  const examCorrectCount = examQuestions.filter((q) =>
    isOptionMatch(examAnswers[q.id] || "", q.correctAnswer)
  ).length;
  const examPercentage =
    examQuestions.length > 0 ? Math.round((examCorrectCount / examQuestions.length) * 100) : 0;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://ssc-tutor-ai.vercel.app/" },
        { "@type": "ListItem", position: 2, name: "Subjects", item: "https://ssc-tutor-ai.vercel.app/subjects" },
        { "@type": "ListItem", position: 3, name: subject.name, item: `https://ssc-tutor-ai.vercel.app${url}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Course",
      name: `SSC ${subject.name}`,
      description: `Chapter-wise digital study guide, V.V.I topics, board Q&A, locked mastery exam, and printable A4 PDF notes for SSC ${subject.name}.`,
      provider: {
        "@type": "EducationalOrganization",
        name: "SSC Tutor AI",
        sameAs: "https://ssc-tutor-ai.vercel.app/",
      },
    },
  ];

  const markdownClasses = cn(
    "prose prose-slate dark:prose-invert max-w-none break-words text-sm sm:text-[15px]",
    "prose-p:my-2 prose-p:leading-[1.8]",
    "prose-ul:my-2 prose-li:my-1 prose-li:leading-[1.75]",
    "[&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
    "[&_.katex-display]:overflow-x-auto [&_.katex-display]:py-1.5"
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-6 sm:py-10 transition-colors font-bn">
      <SEO
        title={`SSC ${subject.name} | ডিজিটাল গাইড বই ও প্রস্তুতি পরীক্ষা — SSC Tutor AI`}
        description={`এসএসসি ${subject.name} বিষয়ের সব অধ্যায়ের গুরুত্বপূর্ণ V.V.I টপিক, সহজ ডিজিটাল গাইড, অধ্যায়ভিত্তিক পরীক্ষা ও প্রিন্টযোগ্য A4 PDF।`}
        href={url}
        jsonLd={jsonLd}
      />

      {/* LOCKED FOCUS CHAPTER MASTERY EXAM OVERLAY (NO BACK WITHOUT SUBMIT OR CANCEL) */}
      {isExamOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-50 dark:bg-slate-950 flex flex-col overflow-hidden">
          {/* Locked Exam Header */}
          <div className="shrink-0 bg-slate-900 text-white border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 shadow-md">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-bold text-amber-300 uppercase tracking-wide">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                <span>{examSubmitted ? "পরীক্ষার ফলাফল ও বিশ্লেষণ" : "লকড মাস্টারি পরীক্ষা (লক্ষ্য 80%+)"}</span>
              </div>
              <h2 className="text-sm sm:text-base font-black truncate mt-0.5">{selectedChapter}</h2>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {!examSubmitted ? (
                <>
                  <div className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1.5 rounded-xl font-mono text-xs font-bold text-emerald-400 border border-slate-700">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{formatTimer(examTimeElapsed)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCancelConfirm(true)}
                    className="px-3 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 text-xs font-bold transition-colors"
                  >
                    বাতিল করো
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleCloseLockedExam}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  গাইডে ফিরে যাও
                </button>
              )}
            </div>
          </div>

          {/* Cancel Confirmation Modal */}
          {showCancelConfirm && !examSubmitted && (
            <div className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                <div className="flex items-center gap-2.5 text-red-600 dark:text-red-400 font-bold text-base mb-2">
                  <AlertTriangle className="h-5 w-5 shrink-0" />
                  <span>পরীক্ষা বাতিল করবেন?</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                  আপনি এখনো উত্তর জমা দেননি। এখন বের হয়ে গেলে বর্তমান পরীক্ষার উত্তরগুলো সংরক্ষিত হবে না।
                </p>
                <div className="flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowCancelConfirm(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-bold"
                  >
                    পরীক্ষা চালিয়ে যাই
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseLockedExam}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold"
                  >
                    হ্যাঁ, বাতিল করো
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Scrollable Exam Body */}
          <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-6">
            <div className="mx-auto max-w-3xl space-y-6 pb-10">
              {!examSubmitted ? (
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-3.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2">
                  <span>
                    সকল প্রশ্নের উত্তর দিয়ে <strong>জমা দিন</strong>। ৮০%+ পেলে অধ্যায়টি স্বয়ংক্রিয়ভাবে মাস্টার্ড হিসেবে সেভ হবে।
                  </span>
                  <span className="font-mono font-bold shrink-0">
                    {Object.keys(examAnswers).length}/{examQuestions.length}
                  </span>
                </div>
              ) : (
                /* Result Summary Banner */
                <div
                  className={cn(
                    "rounded-2xl p-6 text-white shadow-lg",
                    examPercentage >= 80
                      ? "bg-gradient-to-br from-emerald-600 to-teal-700"
                      : "bg-gradient-to-br from-amber-600 to-red-700"
                  )}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full mb-2">
                        {examPercentage >= 80 ? (
                          <>
                            <Trophy className="h-3.5 w-3.5" />
                            <span>মিশন সফল! অধ্যায় মাস্টার্ড</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="h-3.5 w-3.5" />
                            <span>আরও অনুশীলন প্রয়োজন (লক্ষ্য 80%+)</span>
                          </>
                        )}
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-black font-mono">
                        স্কোর: {examCorrectCount} / {examQuestions.length} ({examPercentage}%)
                      </h3>
                      <p className="text-sm text-white/90 mt-1">
                        {examPercentage >= 80
                          ? "অসাধারণ! আপনার ফলাফল আপনার ব্রাউজারে স্থায়ীভাবে সংরক্ষণ করা হয়েছে।"
                          : "খারাপ ফলাফল এড়াতে নিচের ভুল প্রশ্নগুলোর সঠিক উত্তর ও ব্যাখ্যা এখনই মুখস্থ করে আরেকবার পরীক্ষা দিন।"}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isCooldownActive}
                        onClick={() => {
                          setExamAnswers({});
                          setExamSubmitted(false);
                          setExamStartTime(Date.now());
                          setExamTimeElapsed(0);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-white text-slate-900 font-bold text-xs sm:text-sm hover:bg-slate-100 disabled:opacity-60 disabled:cursor-not-allowed transition-colors font-mono"
                      >
                        {isCooldownActive
                          ? `আবার পরীক্ষা: ${formatTimer(cooldownRemainingSec)}`
                          : "আবার পরীক্ষা দাও"}
                      </button>
                      <Link
                        to="/progress"
                        onClick={handleCloseLockedExam}
                        className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs text-center transition-colors"
                      >
                        সকল অগ্রগতি দেখো &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {/* Questions List */}
              {examQuestions.map((q, qIdx) => {
                const selected = examAnswers[q.id];
                return (
                  <div
                    key={q.id || qIdx}
                    className="rounded-2xl bg-white dark:bg-slate-900 p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs"
                  >
                    <div className="flex items-start gap-2.5 mb-4">
                      <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0 mt-0.5">
                        {qIdx + 1}
                      </span>
                      <div className={cn(markdownClasses, "font-bold text-slate-900 dark:text-white")}>
                        <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
                          {q.question}
                        </ReactMarkdown>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = selected === opt;
                        const isCorrect = examSubmitted && isOptionMatch(opt, q.correctAnswer);
                        const isWrongPicked =
                          examSubmitted && isPicked && !isOptionMatch(opt, q.correctAnswer);

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={examSubmitted}
                            onClick={() => setExamAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                            className={cn(
                              "w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all flex items-center justify-between gap-3",
                              isCorrect
                                ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-bold ring-1 ring-emerald-500"
                                : isWrongPicked
                                ? "border-red-500 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-200 ring-1 ring-red-500"
                                : isPicked
                                ? "border-primary-600 bg-primary-50 dark:bg-primary-950/60 text-primary-800 dark:text-primary-200 font-bold ring-1 ring-primary-500"
                                : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                            )}
                          >
                            <MathText text={opt} inline />
                            {isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />}
                            {isWrongPicked && <XCircle className="h-5 w-5 text-red-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    {examSubmitted && q.explanation && (
                      <div className="mt-4 rounded-xl bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-bold text-emerald-700 dark:text-emerald-400 block mb-1">
                          সঠিক ব্যাখ্যা (মুখস্থ করে নিন):
                        </span>
                        <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
                          {q.explanation}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>
                );
              })}

              {!examSubmitted && (
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCancelConfirm(true)}
                    className="w-full sm:w-auto px-5 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    পরীক্ষা বাতিল করো
                  </button>
                  <button
                    type="button"
                    disabled={Object.keys(examAnswers).length < examQuestions.length}
                    onClick={handleSubmitLockedExam}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg disabled:opacity-40 transition-all"
                  >
                    {Object.keys(examAnswers).length < examQuestions.length
                      ? `সবগুলো উত্তর দিন (${Object.keys(examAnswers).length}/${examQuestions.length})`
                      : "উত্তর জমা দিন ও ফলাফল দেখুন"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        {/* Top Back Link & Actions */}
        <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/subjects"
            className="inline-flex items-center text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
          >
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            <span>সকল বিষয় ও গাইড</span>
          </Link>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              to="/progress"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-primary-600 transition-colors"
            >
              <BarChart3 className="h-3.5 w-3.5 text-emerald-600" />
              <span>আমার অগ্রগতি</span>
            </Link>

            <Link
              to={`/textbooks?book=${encodeURIComponent(subjectId || "")}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 hover:bg-amber-100 transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>NCTB মূল বই (2026 PDF)</span>
            </Link>

            <button
              onClick={handleBookmark}
              disabled={isBookmarked}
              className={cn(
                "flex items-center px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all",
                isBookmarked
                  ? "bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                  : "bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-300 border border-primary-200 dark:border-primary-800 hover:bg-primary-100 shadow-xs"
              )}
            >
              <BookmarkPlus className="h-3.5 w-3.5 mr-1.5" />
              {isBookmarked ? "সেভ করা আছে" : "বুকমার্ক"}
            </button>
          </div>
        </div>

        {/* Subject Hero Banner + Progress Tracker */}
        <div className="no-print mb-6 sm:mb-8 rounded-2xl bg-white dark:bg-slate-950 p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Subject Code: {subject.code}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  সকল {totalChapters}টি অধ্যায় • ডিজিটাল গাইড ও প্রিন্ট কপি
                </span>
              </div>
              <h1 className="text-xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                {subject.name}
              </h1>
            </div>

            {/* Syllabus Completion Progress Meter */}
            <div className="w-full md:w-72 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="text-slate-700 dark:text-slate-300">অধ্যায় মাস্টারি অগ্রগতি</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                  {completedCount}/{totalChapters} ({progressPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500 rounded-full"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Main Split Workspace: Left Chapter Index, Right Digital Guide Reader */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Chapter List Panel */}
          <div
            className={cn(
              "no-print lg:col-span-4 space-y-3",
              selectedChapter ? "hidden lg:block" : "block"
            )}
          >
            <div className="rounded-2xl bg-white dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary-600" />
                  <span>অধ্যায় সূচিপত্র</span>
                </h2>
                <span className="text-[11px] text-slate-400">সব অধ্যায় অন্তর্ভুক্ত</span>
              </div>

              {subject.chapters.length > 6 && (
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={chapterSearch}
                    onChange={(e) => setChapterSearch(e.target.value)}
                    placeholder="অধ্যায় খুঁজুন..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-primary-500"
                  />
                </div>
              )}

              <div className="space-y-2 max-h-[65vh] lg:max-h-[72vh] overflow-y-auto pr-1 custom-scrollbar">
                {filteredChapters.map((chapter) => {
                  const realIdx = subject.chapters.indexOf(chapter);
                  const isSelected = selectedChapter === chapter;
                  const key = `${subjectId}:${chapter}`;
                  const isDone = !!completedChapters[key];
                  const mastery = chapterMastery[key];

                  return (
                    <div
                      key={chapter}
                      className={cn(
                        "flex items-center gap-2 p-2.5 sm:p-3 rounded-xl border transition-all",
                        isSelected
                          ? "bg-primary-50/90 dark:bg-primary-950/50 border-primary-300 dark:border-primary-700 shadow-xs"
                          : "bg-slate-50/60 dark:bg-slate-900/50 border-slate-200/70 dark:border-slate-800 hover:border-primary-300 dark:hover:border-primary-700"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => toggleChapterComplete(subjectId || "", chapter)}
                        title={isDone ? "অসম্পূর্ণ হিসেবে চিহ্নিত করো" : "পড়া শেষ হলে টিক দাও"}
                        className="shrink-0 text-slate-400 hover:text-emerald-600 transition-colors p-0.5"
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500 fill-emerald-500/15" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => loadChapterGuide(chapter)}
                        className="flex-1 text-left min-w-0 flex items-center justify-between gap-2 group"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono font-bold text-primary-600 dark:text-primary-400">
                              অধ্যায় {realIdx + 1}
                            </span>
                            {mastery && (
                              <span
                                className={cn(
                                  "text-[10px] font-mono font-bold px-1.5 py-0.2 rounded",
                                  mastery.mastered
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                    : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                )}
                              >
                                {mastery.bestPercentage}%
                              </span>
                            )}
                          </div>
                          <span
                            className={cn(
                              "text-sm font-semibold block truncate",
                              isDone
                                ? "text-slate-500 dark:text-slate-400 line-through decoration-emerald-500/40"
                                : "text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400"
                            )}
                          >
                            {chapter}
                          </span>
                        </div>
                        <ChevronRight
                          className={cn(
                            "h-4 w-4 shrink-0 transition-transform",
                            isSelected
                              ? "text-primary-600 translate-x-0.5"
                              : "text-slate-400 group-hover:translate-x-0.5"
                          )}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Panel: Interactive Digital Chapter Guide Book Reader */}
          <div className={cn("lg:col-span-8", !selectedChapter && "hidden lg:block")}>
            {/* Mobile Back to Chapter Index Button */}
            {selectedChapter && (
              <button
                type="button"
                onClick={() => {
                  setSelectedChapter(null);
                  setSearchParams({}, { replace: true });
                }}
                className="no-print lg:hidden mb-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-xs"
              >
                <ArrowLeft className="h-4 w-4 text-primary-600" />
                <span>অধ্যায় তালিকায় ফিরে যাও</span>
              </button>
            )}

            {!selectedChapter ? (
              <div className="rounded-2xl bg-white dark:bg-slate-950 p-10 text-center border border-slate-200 dark:border-slate-800 shadow-xs min-h-[420px] flex flex-col items-center justify-center">
                <div className="h-16 w-16 rounded-2xl bg-primary-50 dark:bg-primary-950/60 flex items-center justify-center mb-4 text-primary-600">
                  <FileText className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  যেকোনো অধ্যায় নির্বাচন করো
                </h3>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
                  বাম পাশের সূচিপত্র থেকে অধ্যায় বেছে নিলেই গুরুত্বপূর্ণ V.V.I টপিক, সূত্র, বোর্ড প্রশ্নোত্তর, A4 PDF কপি এবং পড়া শেষে অধ্যায় মাস্টারি পরীক্ষা দিতে পারবে।
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Action Toolbar */}
                <div className="no-print rounded-2xl bg-white dark:bg-slate-950 p-3 sm:p-4 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { id: "all", label: "পূর্ণ গাইড" },
                        { id: "notes", label: "গুরুত্বপূর্ণ ও সূত্র" },
                        { id: "qa", label: "ক ও খ প্রশ্নোত্তর" },
                        { id: "tips", label: "CQ ও MCQ টিপস" },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id as any)}
                          className={cn(
                            "px-3 py-1.5 rounded-xl text-xs font-bold transition-all",
                            activeTab === tab.id
                              ? "bg-primary-600 text-white shadow-xs"
                              : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                          )}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => loadChapterGuide(selectedChapter, true)}
                        disabled={isLoadingGuide}
                        title="গাইডটি নতুন করে আপডেট করো"
                        className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                      >
                        <RotateCcw className={cn("h-4 w-4", isLoadingGuide && "animate-spin")} />
                      </button>

                      <button
                        type="button"
                        onClick={() => window.print()}
                        disabled={!guideData || isLoadingGuide}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 disabled:opacity-40"
                      >
                        <Printer className="h-3.5 w-3.5 text-emerald-600" />
                        <span>প্রিন্ট</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadPDF}
                        disabled={!guideData || isLoadingGuide || isDownloadingPdf}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs disabled:opacity-40 transition-colors"
                      >
                        {isDownloadingPdf ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                        <span>PDF কপি</span>
                      </button>
                    </div>
                  </div>

                  {/* Quick Study Bridges + Instant Exam Launcher */}
                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={!guideData || isLoadingGuide || isCooldownActive}
                      onClick={handleStartLockedExam}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black shadow-sm transition-all",
                        isCooldownActive
                          ? "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-not-allowed font-mono"
                          : "bg-gradient-to-r from-indigo-600 to-primary-600 hover:from-indigo-700 hover:to-primary-700 text-white disabled:opacity-40"
                      )}
                    >
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {isCooldownActive
                          ? `অপেক্ষা করুন (${formatTimer(cooldownRemainingSec)})`
                          : "পড়া শেষে পরীক্ষা দাও"}
                      </span>
                    </button>

                    <Link
                      to={`/tutor?subject=${encodeURIComponent(subject.name)}&chapter=${encodeURIComponent(
                        selectedChapter
                      )}&prompt=${encodeURIComponent(
                        `${selectedChapter} অধ্যায়টি সহজ ভাষায় ও বাস্তব উদাহরণ দিয়ে বুঝিয়ে দাও ভাইয়া`
                      )}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800 text-xs font-bold hover:bg-primary-100 transition-colors"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      <span>টিউটরের কাছে বোঝো</span>
                    </Link>

                    <Link
                      to={`/model-tests?mode=test_paper&subject=${encodeURIComponent(subjectId || "physics")}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-200 transition-colors"
                    >
                      <Landmark className="h-3.5 w-3.5 text-emerald-600" />
                      <span>বোর্ড টেস্ট পেপার</span>
                    </Link>
                  </div>
                </div>

                {/* Loading State (Zero-Error Persistent Retry) */}
                {isLoadingGuide && (
                  <div className="rounded-2xl bg-white dark:bg-slate-950 p-10 sm:p-14 text-center border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col items-center justify-center min-h-[360px]">
                    <Loader2 className="h-10 w-10 text-primary-600 animate-spin mb-4" />
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      &ldquo;{selectedChapter}&rdquo; অধ্যায়ের পূর্ণাঙ্গ গাইড ও পরীক্ষা প্রস্তুত হচ্ছে...
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
                      {guideLoadAttempt === 1
                        ? "সবচেয়ে গুরুত্বপূর্ণ V.V.I টপিক, সূত্র, বোর্ড ক ও খ প্রশ্নোত্তর এবং মুখস্থ যাচাই পরীক্ষা লোড হচ্ছে।"
                        : `সার্ভার রিকোয়েস্ট প্রক্রিয়াধীন রয়েছে (স্বয়ংক্রিয় ধাপ ${guideLoadAttempt}/6) — অনুগ্রহ করে অপেক্ষা করো, গাইড অবশ্যই আসবে...`}
                    </p>
                  </div>
                )}

                {/* Gentle Non-Blocking Notice when Offline/Resilient Edition is Displayed */}
                {!isLoadingGuide && isFallbackGuide && guideData && (
                  <div className="no-print rounded-xl bg-amber-50 dark:bg-amber-950/40 px-4 py-3 border border-amber-200 dark:border-amber-800/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-amber-900 dark:text-amber-200 font-semibold">
                      সার্ভার ব্যস্ত থাকায় এই অধ্যায়ের দ্রুত অফলাইন স্টাডি গাইড দেখানো হচ্ছে।
                    </span>
                    <button
                      type="button"
                      onClick={() => loadChapterGuide(selectedChapter, true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>বিস্তারিত AI গাইড আনো</span>
                    </button>
                  </div>
                )}

                {/* Printable Authentic Guide Book Document */}
                {!isLoadingGuide && guideData && (
                  <>
                    <div
                      id="ssc-chapter-guide"
                      ref={guidePrintRef}
                      className="relative rounded-2xl bg-white dark:bg-slate-950 p-5 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
                    >
                      {/* Subtle Watermark */}
                      <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-[0.03] dark:opacity-[0.04]">
                        <span className="font-sans text-4xl sm:text-6xl font-black tracking-widest -rotate-12 text-slate-900 dark:text-white">
                          SSC TUTOR AI
                        </span>
                      </div>

                      {/* Guide Header */}
                      <div className="relative z-10 pb-5 mb-6 border-b-2 border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                            <span className="uppercase tracking-wider font-sans">
                              SSC DIGITAL GUIDE BOOK • CODE {subject.code}
                            </span>
                          </div>
                          <h2 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white leading-snug">
                            {selectedChapter}
                          </h2>
                          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                            বিষয়: {subject.name} • এনসিটিবি কারিকুলাম ও বোর্ড পরীক্ষা নির্দেশিকা
                          </p>
                        </div>

                        <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                          ssc-tutor-ai.vercel.app
                        </div>
                      </div>

                      <div className="relative z-10 space-y-7">
                        {/* Section 1: V.V.I Highlighted Topics + Overview + Key Points + Formulas */}
                        {(activeTab === "all" || activeTab === "notes") && (
                          <>
                            {/* MUST-KNOW V.V.I TOPICS BOX */}
                            {guideData.vviTopics && guideData.vviTopics.length > 0 && (
                              <section className="rounded-2xl bg-gradient-to-br from-rose-50 via-amber-50/70 to-white dark:from-rose-950/30 dark:via-amber-950/20 dark:to-slate-900 p-4 sm:p-5 border-2 border-amber-300/80 dark:border-amber-700/60 shadow-xs">
                                <h3 className="text-base sm:text-lg font-black text-rose-800 dark:text-rose-300 flex items-center gap-2 mb-3.5">
                                  <Flame className="h-5 w-5 text-rose-600 shrink-0" />
                                  <span>পরীক্ষায় নিশ্চিত আসার মতো গুরুত্বপূর্ণ বিষয়বস্তু (Must-Know V.V.I)</span>
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {guideData.vviTopics.map((vvi, idx) => (
                                    <div
                                      key={idx}
                                      className="rounded-xl bg-white/95 dark:bg-slate-950/90 p-3.5 border border-amber-200/80 dark:border-amber-800/50 shadow-xs"
                                    >
                                      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                                        <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                                          {idx + 1}. {vvi.topic}
                                        </span>
                                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                                          {vvi.priority || "★★★ 100% V.V.I"}
                                        </span>
                                      </div>
                                      <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                                        <ReactMarkdown
                                          remarkPlugins={[remarkGfm, remarkMath]}
                                          rehypePlugins={[rehypeKatex]}
                                        >
                                          {vvi.mustKnow}
                                        </ReactMarkdown>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </section>
                            )}

                            <section>
                              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                                <Sparkles className="h-4 w-4 text-primary-600 shrink-0" />
                                <span>অধ্যায়ের মূল কথা ও সহজ সারাংশ</span>
                              </h3>
                              <div className="rounded-xl bg-slate-50 dark:bg-slate-900/70 p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800">
                                <div className={markdownClasses}>
                                  <ReactMarkdown
                                    remarkPlugins={[remarkGfm, remarkMath]}
                                    rehypePlugins={[rehypeKatex]}
                                  >
                                    {guideData.overview}
                                  </ReactMarkdown>
                                </div>
                              </div>
                            </section>

                            {guideData.formulasOrRules?.length > 0 && (
                              <section>
                                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                                  <Calculator className="h-4 w-4 text-emerald-600 shrink-0" />
                                  <span>এক নজরে গুরুত্বপূর্ণ সূত্র ও মূল নিয়মাবলি (ঠাডা মুখস্থ)</span>
                                </h3>
                                <div className="grid grid-cols-1 gap-2.5">
                                  {guideData.formulasOrRules.map((item, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-start gap-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 p-3.5 border border-emerald-200/70 dark:border-emerald-800/50"
                                    >
                                      <span className="font-mono text-xs font-black bg-emerald-600 text-white h-5 w-5 rounded-md flex items-center justify-center shrink-0 mt-0.5">
                                        {idx + 1}
                                      </span>
                                      <div className={markdownClasses}>
                                        <ReactMarkdown
                                          remarkPlugins={[remarkGfm, remarkMath]}
                                          rehypePlugins={[rehypeKatex]}
                                        >
                                          {item}
                                        </ReactMarkdown>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </section>
                            )}

                            {guideData.keyPoints?.length > 0 && (
                              <section>
                                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                                  <BookOpen className="h-4 w-4 text-primary-600 shrink-0" />
                                  <span>টপিকভিত্তিক সহজ ব্যাখ্যা ও সংজ্ঞা</span>
                                </h3>
                                <div className="space-y-3">
                                  {guideData.keyPoints.map((kp, idx) => (
                                    <div
                                      key={idx}
                                      className="rounded-xl bg-white dark:bg-slate-900/50 p-4 border border-slate-200 dark:border-slate-800"
                                    >
                                      <h4 className="font-bold text-sm sm:text-base text-primary-700 dark:text-primary-400 mb-1.5">
                                        {idx + 1}. {kp.title}
                                      </h4>
                                      <div className={markdownClasses}>
                                        <ReactMarkdown
                                          remarkPlugins={[remarkGfm, remarkMath]}
                                          rehypePlugins={[rehypeKatex]}
                                        >
                                          {kp.explanation}
                                        </ReactMarkdown>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </section>
                            )}
                          </>
                        )}

                        {/* Section 2: Knowledge (ক) & Comprehension (খ) Q&A */}
                        {(activeTab === "all" || activeTab === "qa") && (
                          <>
                            {guideData.knowledgeQuestions?.length > 0 && (
                              <section>
                                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                                  <Award className="h-4 w-4 text-amber-600 shrink-0" />
                                  <span>বোর্ড পরীক্ষার গুরুত্বপূর্ণ জ্ঞানমূলক (ক - 1 নম্বর)</span>
                                </h3>
                                <div className="space-y-3">
                                  {guideData.knowledgeQuestions.map((item, idx) => (
                                    <div
                                      key={idx}
                                      className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-4 border border-slate-200/80 dark:border-slate-800"
                                    >
                                      <div className="flex flex-wrap items-start justify-between gap-2 mb-1.5">
                                        <p className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                          প্রশ্ন {idx + 1}: {item.q}
                                        </p>
                                        {item.boardHint && (
                                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 shrink-0">
                                            {item.boardHint}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pl-2 border-l-2 border-emerald-500">
                                        <ReactMarkdown
                                          remarkPlugins={[remarkGfm, remarkMath]}
                                          rehypePlugins={[rehypeKatex]}
                                        >
                                          {`**উত্তর:** ${item.a}`}
                                        </ReactMarkdown>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </section>
                            )}

                            {guideData.comprehensionQuestions?.length > 0 && (
                              <section>
                                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                                  <FileText className="h-4 w-4 text-indigo-600 shrink-0" />
                                  <span>গুরুত্বপূর্ণ অনুধাবনমূলক প্রশ্নোত্তর (খ - 2 নম্বর)</span>
                                </h3>
                                <div className="space-y-3">
                                  {guideData.comprehensionQuestions.map((item, idx) => (
                                    <div
                                      key={idx}
                                      className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-4 border border-slate-200/80 dark:border-slate-800"
                                    >
                                      <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                                        <p className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                          প্রশ্ন {idx + 1}: {item.q}
                                        </p>
                                        {item.boardHint && (
                                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 shrink-0">
                                            {item.boardHint}
                                          </span>
                                        )}
                                      </div>
                                      <div className={cn(markdownClasses, "pl-3 border-l-2 border-indigo-500")}>
                                        <ReactMarkdown
                                          remarkPlugins={[remarkGfm, remarkMath]}
                                          rehypePlugins={[rehypeKatex]}
                                        >
                                          {item.a}
                                        </ReactMarkdown>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </section>
                            )}
                          </>
                        )}

                        {/* Section 3: CQ Strategy & MCQ Tricks & Common Exam Traps */}
                        {(activeTab === "all" || activeTab === "tips") && (
                          <>
                            {guideData.commonMistakes && guideData.commonMistakes.length > 0 && (
                              <section>
                                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                                  <ShieldAlert className="h-4 w-4 text-red-600 shrink-0" />
                                  <span>পরীক্ষার হলে যে ভুলগুলো একদমই করবে না (নম্বর বাঁচানোর উপায়)</span>
                                </h3>
                                <ul className="space-y-2">
                                  {guideData.commonMistakes.map((mistake, idx) => (
                                    <li
                                      key={idx}
                                      className="flex items-start gap-2.5 rounded-xl bg-red-50/60 dark:bg-red-950/20 p-3.5 border border-red-200/70 dark:border-red-800/50 text-sm text-slate-800 dark:text-slate-200"
                                    >
                                      <span className="font-bold text-red-600 shrink-0">⚠</span>
                                      <div className={markdownClasses}>
                                        <ReactMarkdown
                                          remarkPlugins={[remarkGfm, remarkMath]}
                                          rehypePlugins={[rehypeKatex]}
                                        >
                                          {mistake}
                                        </ReactMarkdown>
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              </section>
                            )}

                            {guideData.cqStrategy && (
                              <section>
                                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                                  <BrainCircuit className="h-4 w-4 text-primary-600 shrink-0" />
                                  <span>সৃজনশীল (গ ও ঘ) পূর্ণ নম্বর পাওয়ার কৌশল</span>
                                </h3>
                                <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 p-4 border border-blue-200/70 dark:border-blue-800/50">
                                  <div className={markdownClasses}>
                                    <ReactMarkdown
                                      remarkPlugins={[remarkGfm, remarkMath]}
                                      rehypePlugins={[rehypeKatex]}
                                    >
                                      {guideData.cqStrategy}
                                    </ReactMarkdown>
                                  </div>
                                </div>
                              </section>
                            )}

                            {guideData.mcqTricks?.length > 0 && (
                              <section>
                                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                                  <Lightbulb className="h-4 w-4 text-amber-500 shrink-0" />
                                  <span>বহুনির্বাচনি (MCQ) শর্টকাট টিপস ও সতর্কতা</span>
                                </h3>
                                <ul className="space-y-2">
                                  {guideData.mcqTricks.map((tip, idx) => (
                                    <li
                                      key={idx}
                                      className="flex items-start gap-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 p-3.5 border border-amber-200/70 dark:border-amber-800/50 text-sm text-slate-800 dark:text-slate-200"
                                    >
                                      <span className="font-bold text-amber-600 shrink-0">★</span>
                                      <div className={markdownClasses}>
                                        <ReactMarkdown
                                          remarkPlugins={[remarkGfm, remarkMath]}
                                          rehypePlugins={[rehypeKatex]}
                                        >
                                          {tip}
                                        </ReactMarkdown>
                                      </div>
                                    </li>
                                  ))}
                                </ul>
                              </section>
                            )}
                          </>
                        )}

                        {/* Official Guide Watermark & Copyright Attribution Footer */}
                        <div className="pt-5 mt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400 dark:text-slate-500">
                          <span>
                            SSC TUTOR AI • এনসিটিবি সিলেবাসভিত্তিক ফ্রি ডিজিটাল গাইড সংস্করণ
                          </span>
                          <span className="font-mono">ssc-tutor-ai.vercel.app</span>
                        </div>
                      </div>
                    </div>

                    {/* CHAPTER-END LOCKED MASTERY EXAM LAUNCH CARD (HIDDEN ON PRINT) */}
                    <div className="no-print rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl border border-indigo-500/30">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                        <div className="space-y-2">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
                            <Lock className="h-3.5 w-3.5" />
                            <span>অধ্যায় পড়া শেষ? এবার ঠাডা মুখস্থ যাচাই পরীক্ষা!</span>
                          </div>
                          <h3 className="text-xl sm:text-2xl font-black">
                            {selectedChapter} — মাস্টারি পরীক্ষা
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                            এই অধ্যায়ের গাইডের প্রশ্ন ও সূত্রগুলো একদম মুখস্থ হলো কি না তা যাচাই করুন। একবার পরীক্ষায় ঢুকলে উত্তর সাবমিট বা বাতিল না করা পর্যন্ত পেছনে যাওয়া যাবে না এবং পরীক্ষা শেষ হওয়ার পর পরবর্তী 10 মিনিট এই অধ্যায়ের পরীক্ষা পুনরায় দেওয়া যাবে না। আপনার স্কোর ও অগ্রগতি স্থায়ীভাবে ব্রাউজারে সেভ থাকবে।
                          </p>

                          {currentChapterMastery && (
                            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
                              <span className="px-2.5 py-1 rounded-lg bg-white/10 font-mono">
                                সর্বোচ্চ স্কোর: {currentChapterMastery.bestPercentage}% ({currentChapterMastery.bestScore}/{currentChapterMastery.total})
                              </span>
                              <span className="px-2.5 py-1 rounded-lg bg-white/10 font-mono">
                                পরীক্ষা দিয়েছেন: {currentChapterMastery.attempts} বার
                              </span>
                              {currentChapterMastery.mastered ? (
                                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/25 text-emerald-300 font-bold border border-emerald-400/40">
                                  ✓ মাস্টার্ড (80%+)
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 rounded-lg bg-amber-500/25 text-amber-300 font-bold border border-amber-400/40">
                                  লক্ষ্য: 80%+ পেতে আবার দিন
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={isCooldownActive}
                          onClick={handleStartLockedExam}
                          className={cn(
                            "shrink-0 flex items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm sm:text-base font-black shadow-xl transition-all",
                            isCooldownActive
                              ? "bg-slate-800 text-amber-300 border border-amber-500/40 cursor-not-allowed font-mono"
                              : "bg-white text-slate-950 hover:bg-emerald-50 hover:scale-[1.02] active:scale-[0.98]"
                          )}
                        >
                          {isCooldownActive ? (
                            <>
                              <Clock className="h-5 w-5 text-amber-400 shrink-0" />
                              <span>অপেক্ষা: {formatTimer(cooldownRemainingSec)}</span>
                            </>
                          ) : (
                            <>
                              <Trophy className="h-5 w-5 text-emerald-600 shrink-0" />
                              <span>
                                {currentChapterMastery ? "আবার মাস্টারি পরীক্ষা দাও" : "অধ্যায় পরীক্ষা শুরু করো"}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DEDICATED OFF-SCREEN PUBLICATION-GRADE LIGHT-MODE A4 PDF SHEET (Zero Dark Mode Bleed, Uncut Block Pagination) */}
      {isDownloadingPdf && guideData && selectedChapter && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: "-12000px",
            top: 0,
            width: "760px",
            backgroundColor: "#ffffff",
            color: "#0f172a",
            padding: "8px 10px",
            zIndex: -1,
          }}
        >
          <div ref={guidePdfSheetRef} className="space-y-4 bg-white text-slate-900 font-bn">
            {/* Block 1: Academic Cover Header */}
            <div
              data-pdf-block="true"
              className="rounded-xl border-2 border-emerald-700 bg-emerald-50/40 p-5 flex items-center justify-between gap-4"
            >
              <div>
                <div className="text-[11px] font-sans font-extrabold uppercase tracking-wider text-emerald-700">
                  SSC TUTOR AI • NATIONAL DIGITAL STUDY GUIDE • CODE {subject.code}
                </div>
                <h1 className="text-2xl font-black text-slate-950 mt-1 leading-snug">
                  {selectedChapter}
                </h1>
                <p className="text-xs font-semibold text-slate-600 mt-1">
                  বিষয়: {subject.name} • এনসিটিবি কারিকুলাম ও বোর্ড পরীক্ষা নির্দেশিকা
                </p>
              </div>
              <div className="text-right shrink-0 border-l border-emerald-200 pl-4">
                <div className="text-xs font-black text-emerald-800">SSC 2026–2027</div>
                <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                  ssc-tutor-ai.vercel.app
                </div>
              </div>
            </div>

            {/* Block 2: V.V.I Topics Grid */}
            {guideData.vviTopics && guideData.vviTopics.length > 0 && (
              <div
                data-pdf-block="true"
                className="rounded-xl border border-amber-300 bg-amber-50/40 p-4"
              >
                <h2 className="text-base font-black text-rose-800 mb-3 pb-2 border-b border-amber-200">
                  ★ পরীক্ষায় নিশ্চিত আসার মতো গুরুত্বপূর্ণ বিষয়বস্তু (Must-Know V.V.I)
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {guideData.vviTopics.map((vvi, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg bg-white border border-amber-200 p-3 text-slate-900"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-extrabold text-xs text-slate-950">
                          {idx + 1}. {vvi.topic}
                        </span>
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 shrink-0">
                          {vvi.priority || "100% V.V.I"}
                        </span>
                      </div>
                      <div className="text-xs text-slate-700 leading-relaxed">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                        >
                          {vvi.mustKnow}
                        </ReactMarkdown>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Block 3: Chapter Overview */}
            {guideData.overview && (
              <div
                data-pdf-block="true"
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <h2 className="text-base font-black text-slate-900 mb-2 pb-1.5 border-b border-slate-200">
                  1. অধ্যায়ের মূল কথা ও সহজ সারাংশ
                </h2>
                <div className="text-sm text-slate-800 leading-relaxed space-y-2 [&>p]:m-0">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                  >
                    {guideData.overview}
                  </ReactMarkdown>
                </div>
              </div>
            )}

            {/* Block 4: Formulas or Rules (Grouped compactly or split cleanly) */}
            {guideData.formulasOrRules?.length > 0 && (
              <div
                data-pdf-block="true"
                className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4"
              >
                <h2 className="text-base font-black text-emerald-900 mb-2.5 pb-1.5 border-b border-emerald-200">
                  2. এক নজরে গুরুত্বপূর্ণ সূত্র ও মূল নিয়মাবলি
                </h2>
                <div className="space-y-2">
                  {guideData.formulasOrRules.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-lg bg-white p-2.5 border border-emerald-100 text-xs text-slate-900"
                    >
                      <span className="font-mono text-[10px] font-black bg-emerald-700 text-white h-4.5 w-4.5 rounded flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="leading-relaxed [&>p]:m-0">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                        >
                          {item}
                        </ReactMarkdown>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Block 5+: Key Points (Individual atomic blocks so nothing splits across pages!) */}
            {guideData.keyPoints?.length > 0 && (
              <>
                <div data-pdf-block="true" className="pt-2">
                  <h2 className="text-base font-black text-slate-900 pb-1.5 border-b-2 border-emerald-600">
                    3. টপিকভিত্তিক সহজ ব্যাখ্যা ও সংজ্ঞা
                  </h2>
                </div>
                {guideData.keyPoints.map((kp, idx) => (
                  <div
                    key={idx}
                    data-pdf-block="true"
                    className="rounded-xl border border-slate-200 bg-white p-3.5"
                  >
                    <h3 className="font-bold text-sm text-emerald-800 mb-1">
                      {idx + 1}. {kp.title}
                    </h3>
                    <div className="text-xs text-slate-800 leading-relaxed [&>p]:m-0">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                      >
                        {kp.explanation}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* Knowledge Questions (ক - 1 Mark) — each question card is its own atomic PDF block */}
            {guideData.knowledgeQuestions?.length > 0 && (
              <>
                <div data-pdf-block="true" className="pt-2">
                  <h2 className="text-base font-black text-slate-900 pb-1.5 border-b-2 border-amber-500">
                    4. বোর্ড পরীক্ষার গুরুত্বপূর্ণ জ্ঞানমূলক প্রশ্নোত্তর (ক - 1 নম্বর)
                  </h2>
                </div>
                {guideData.knowledgeQuestions.map((item, idx) => (
                  <div
                    key={idx}
                    data-pdf-block="true"
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="font-bold text-xs text-slate-950 leading-snug">
                        প্রশ্ন {idx + 1}: {item.q}
                      </p>
                      {item.boardHint && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 shrink-0">
                          {item.boardHint}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-800 leading-relaxed pl-2.5 border-l-2 border-emerald-600 [&>p]:m-0">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                      >
                        {`**উত্তর:** ${item.a}`}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* Comprehension Questions (খ - 2 Marks) — each Q&A card is its own atomic PDF block */}
            {guideData.comprehensionQuestions?.length > 0 && (
              <>
                <div data-pdf-block="true" className="pt-2">
                  <h2 className="text-base font-black text-slate-900 pb-1.5 border-b-2 border-indigo-600">
                    5. গুরুত্বপূর্ণ অনুধাবনমূলক প্রশ্নোত্তর (খ - 2 নম্বর)
                  </h2>
                </div>
                {guideData.comprehensionQuestions.map((item, idx) => (
                  <div
                    key={idx}
                    data-pdf-block="true"
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <p className="font-bold text-xs text-slate-950 leading-snug">
                        প্রশ্ন {idx + 1}: {item.q}
                      </p>
                      {item.boardHint && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-900 shrink-0">
                          {item.boardHint}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-800 leading-relaxed pl-2.5 border-l-2 border-indigo-600 space-y-1.5 [&>p]:m-0">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                      >
                        {item.a}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* Exam Strategy & Common Mistakes Blocks */}
            {guideData.commonMistakes && guideData.commonMistakes.length > 0 && (
              <div
                data-pdf-block="true"
                className="rounded-xl border border-red-200 bg-red-50/40 p-4"
              >
                <h2 className="text-base font-black text-red-800 mb-2">
                  6. পরীক্ষার হলে যে ভুলগুলো একদমই করবে না
                </h2>
                <ul className="space-y-1.5">
                  {guideData.commonMistakes.map((mistake, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-slate-800 leading-relaxed [&>div>p]:m-0"
                    >
                      <span className="font-bold text-red-600 shrink-0">•</span>
                      <div>
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                        >
                          {mistake}
                        </ReactMarkdown>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {guideData.cqStrategy && (
              <div
                data-pdf-block="true"
                className="rounded-xl border border-blue-200 bg-blue-50/40 p-4"
              >
                <h2 className="text-base font-black text-blue-900 mb-1.5">
                  7. সৃজনশীল (গ ও ঘ) পূর্ণ নম্বর পাওয়ার কৌশল
                </h2>
                <div className="text-xs text-slate-800 leading-relaxed [&>p]:m-0">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                  >
                    {guideData.cqStrategy}
                  </ReactMarkdown>
                </div>
              </div>
            )}

            {guideData.mcqTricks?.length > 0 && (
              <div
                data-pdf-block="true"
                className="rounded-xl border border-amber-200 bg-amber-50/40 p-4"
              >
                <h2 className="text-base font-black text-amber-900 mb-2">
                  8. বহুনির্বাচনি (MCQ) শর্টকাট টিপস ও সতর্কতা
                </h2>
                <ul className="space-y-1.5">
                  {guideData.mcqTricks.map((tip, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-slate-800 leading-relaxed [&>div>p]:m-0"
                    >
                      <span className="font-bold text-amber-700 shrink-0">★</span>
                      <div>
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                        >
                          {tip}
                        </ReactMarkdown>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

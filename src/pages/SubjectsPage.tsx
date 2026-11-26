import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  Calculator,
  FlaskConical,
  Globe,
  Microscope,
  Landmark,
  ReceiptText,
  Briefcase,
  HeartHandshake,
  History,
  Map,
  Search,
  ArrowRight,
  FileText,
  ExternalLink,
} from "lucide-react";
import { motion } from "framer-motion";
import { SEO } from "@/components/SEO";

const groups = [
  {
    id: "science",
    name: "বিজ্ঞান বিভাগ (Science)",
    color: "bg-blue-500",
    subjects: [
      { id: "physics", name: "Physics (পদার্থবিজ্ঞান)", code: "136", chaptersCount: 14, icon: FlaskConical },
      { id: "chemistry", name: "Chemistry (রসায়ন)", code: "137", chaptersCount: 12, icon: FlaskConical },
      { id: "biology", name: "Biology (জীববিজ্ঞান)", code: "138", chaptersCount: 14, icon: Microscope },
      { id: "higher-math", name: "Higher Math (উচ্চতর গণিত)", code: "126", chaptersCount: 14, icon: Calculator },
    ],
  },
  {
    id: "humanities",
    name: "আবশ্যিক ও মানবিক বিভাগ (Compulsory & Humanities)",
    color: "bg-amber-500",
    subjects: [
      { id: "bangla", name: "Bangla (বাংলা 1ম ও 2য় পত্র)", code: "101", chaptersCount: 19, icon: BookOpen },
      { id: "english", name: "English (ইংরেজি 1ম ও 2য় পত্র)", code: "107", chaptersCount: 12, icon: BookOpen },
      { id: "math", name: "General Math (সাধারণ গণিত)", code: "109", chaptersCount: 17, icon: Calculator },
      { id: "ict", name: "ICT (তথ্য ও যোগাযোগ প্রযুক্তি)", code: "154", chaptersCount: 6, icon: Globe },
      { id: "history", name: "History (ইতিহাস)", code: "153", chaptersCount: 15, icon: History },
      { id: "geography", name: "Geography (ভূগোল)", code: "110", chaptersCount: 15, icon: Map },
      { id: "civics", name: "Civics (পৌরনীতি)", code: "140", chaptersCount: 11, icon: Landmark },
      { id: "economics", name: "Economics (অর্থনীতি)", code: "141", chaptersCount: 10, icon: Landmark },
      { id: "religion", name: "Religion (ধর্ম শিক্ষা)", code: "111", chaptersCount: 5, icon: HeartHandshake },
    ],
  },
  {
    id: "commerce",
    name: "ব্যবসায় শিক্ষা বিভাগ (Business Studies)",
    color: "bg-emerald-500",
    subjects: [
      { id: "accounting", name: "Accounting (হিসাববিজ্ঞান)", code: "146", chaptersCount: 12, icon: ReceiptText },
      { id: "finance", name: "Finance & Banking (ফিন্যান্স ও ব্যাংকিং)", code: "152", chaptersCount: 13, icon: Landmark },
      { id: "entrepreneurship", name: "Business Entrepreneurship (ব্যবসায় উদ্যোগ)", code: "143", chaptersCount: 12, icon: Briefcase },
    ],
  },
];

export function SubjectsPage() {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") ?? "";
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [activeStream, setActiveStream] = useState<"all" | "science" | "humanities" | "commerce">("all");

  useEffect(() => {
    const paramSearch = searchParams.get("search") ?? "";
    if (paramSearch) {
      setSearchQuery(paramSearch);
    }
  }, [searchParams]);

  const filteredGroups = groups
    .filter((g) => activeStream === "all" || g.id === activeStream)
    .map((g) => ({
      ...g,
      subjects: g.subjects.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.code.includes(searchQuery.trim())
      ),
    }))
    .filter((g) => g.subjects.length > 0);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 sm:py-14 transition-colors font-bn">
      <SEO
        title="এসএসসি সকল বিষয় ও ডিজিটাল গাইড বই | SSC Subjects Digital Guide — SSC Tutor AI"
        description="বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগের ১৬টি বিষয়ের অধ্যায়ভিত্তিক সহজ ডিজিটাল গাইড বই (SSC 2026–2027), সূত্র, বোর্ড সাজেশন, মাস্টারি পরীক্ষা ও প্রিন্টযোগ্য PDF।"
        href="/subjects"
        keywords="SSC Subjects Digital Guide, এসএসসি ডিজিটাল গাইড, পাঞ্জেরী গাইড ডিজিটাল, লেকচার গাইড PDF, SSC Physics Chemistry Math Biology Bangla English ICT Accounting Guide Book, Bangladesh NCTB Class 9 10 Guide"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "SSC Subjects Digital Study Guides",
          url: "https://ssc-tutor-ai.vercel.app/subjects",
          description: "Comprehensive SSC chapter-wise study guides, formulas, and board exam notes for Bangladesh NCTB curriculum.",
        }}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-3">
            <FileText className="h-3.5 w-3.5" />
            <span>এনসিটিবি সিলেবাস • অধ্যায়ভিত্তিক ডিজিটাল গাইড ও প্রিন্ট কপি</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-snug">
            এসএসসি ডিজিটাল গাইড বই ও বিষয়সমূহ
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            যেকোনো বিষয় নির্বাচন করলে সেই বইয়ের প্রতিটি অধ্যায়ের সহজ গাইড নোট, সূত্র, বোর্ড প্রশ্নোত্তর ও প্রিন্ট/PDF কপি পেয়ে যাবে।
          </p>

          {/* Official NCTB Textbooks Library Button */}
          <div className="mt-4 flex justify-center">
            <Link
              to="/textbooks"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 bg-white dark:bg-slate-950 px-4 py-2 rounded-full border border-emerald-200 dark:border-emerald-800 shadow-xs transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>নবম-দশম আপডেটেড মূল বোর্ড বই (2026 PDF)</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Search & Stream Filter Controls */}
        <div className="mt-8 sm:mt-10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white dark:bg-slate-950 p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          {/* Stream Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {[
              { id: "all", label: "সকল বিভাগ" },
              { id: "science", label: "বিজ্ঞান" },
              { id: "humanities", label: "মানবিক ও আবশ্যিক" },
              { id: "commerce", label: "ব্যবসায় শিক্ষা" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveStream(tab.id as any)}
                className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  activeStream === tab.id
                    ? "bg-primary-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="বিষয়ের নাম বা কোড লিখো (যেমন: 136)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none focus:border-primary-500 transition-colors"
            />
          </div>
        </div>

        {/* Subjects Grid */}
        <div className="mt-8 sm:mt-12 space-y-10 sm:space-y-14">
          {filteredGroups.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
              দুঃখিত, এই নামে কোনো বিষয় খুঁজে পাওয়া যায়নি।
            </div>
          ) : (
            filteredGroups.map((group, groupIdx) => (
              <div key={group.name}>
                <h2 className="flex items-center text-base sm:text-xl font-bold text-slate-900 dark:text-white mb-4 sm:mb-6">
                  <span className={`mr-2.5 flex h-3 w-3 rounded-full shrink-0 ${group.color}`}></span>
                  {group.name}
                </h2>
                <div className="grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {group.subjects.map((subject, idx) => {
                    const Icon = subject.icon;
                    return (
                      <motion.div
                        key={subject.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: groupIdx * 0.05 + idx * 0.03 }}
                      >
                        <Link
                          to={`/subjects/${subject.id}`}
                          className="group relative flex flex-col justify-between rounded-2xl bg-white dark:bg-slate-950 p-5 sm:p-6 shadow-xs border border-slate-200 dark:border-slate-800 transition-all hover:shadow-md hover:border-primary-400 dark:hover:border-primary-600 active:scale-[0.99] h-full"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800 transition-colors group-hover:bg-primary-50 dark:group-hover:bg-primary-950/60 group-hover:text-primary-600 dark:group-hover:text-primary-400">
                              <Icon className="h-6 w-6" />
                            </div>
                            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
                              Code {subject.code}
                            </span>
                          </div>

                          <div className="mt-4">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                              {subject.name}
                            </h3>
                            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                              <span>{subject.chaptersCount}টি অধ্যায় • ডিজিটাল গাইড</span>
                              <ArrowRight className="h-3.5 w-3.5 text-primary-500 group-hover:translate-x-1 transition-transform" />
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  Download,
  ExternalLink,
  Search,
  Globe,
  Sparkles,
  FileText,
  Landmark,
  BookMarked,
  Maximize2,
  Minimize2,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { SEO } from "@/components/SEO";
import {
  NCTB_2026_TEXTBOOKS,
  NCTB_OFFICIAL_CLASS_9_10_PORTAL,
  NCTBTextbook,
  TextbookStream,
  findTextbookForSubject,
  getDriveDownloadUrl,
  getDrivePreviewUrl,
  getDriveViewUrl,
} from "@/lib/nctbTextbooks";
import { cn } from "@/lib/utils";

const streamTabs: { id: "all" | TextbookStream; label: string }[] = [
  { id: "all", label: "সকল বোর্ড বই (29টি)" },
  { id: "compulsory", label: "আবশ্যিক" },
  { id: "science", label: "বিজ্ঞান" },
  { id: "humanities", label: "মানবিক" },
  { id: "commerce", label: "ব্যবসায় শিক্ষা" },
  { id: "elective", label: "ধর্ম ও ঐচ্ছিক" },
];

export function TextbooksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialBookParam = searchParams.get("book") || undefined;

  const [selectedBook, setSelectedBook] = useState<NCTBTextbook>(() =>
    findTextbookForSubject(initialBookParam)
  );
  const [version, setVersion] = useState<"bn" | "en">("bn");
  const [activeStream, setActiveStream] = useState<"all" | TextbookStream>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isExpandedReader, setIsExpandedReader] = useState(false);

  const readerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const param = searchParams.get("book");
    if (param) {
      const found = NCTB_2026_TEXTBOOKS.find(
        (b) => b.id === param || b.subjectId === param
      );
      if (found) {
        setSelectedBook(found);
      }
    }
  }, [searchParams]);

  const handleSelectBook = (book: NCTBTextbook) => {
    setSelectedBook(book);
    setSearchParams({ book: book.id }, { replace: true });
    if (typeof window !== "undefined" && window.innerWidth < 1024 && readerRef.current) {
      readerRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const filteredBooks = NCTB_2026_TEXTBOOKS.filter((book) => {
    const matchesStream = activeStream === "all" || book.stream === activeStream;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      book.titleBn.toLowerCase().includes(q) ||
      book.titleEn.toLowerCase().includes(q) ||
      (book.code && book.code.includes(q));
    return matchesStream && matchesQuery;
  });

  const activeDriveId =
    version === "en" ? selectedBook.enDriveId : selectedBook.bnDriveId;
  const hasSeparateEnglish = selectedBook.bnDriveId !== selectedBook.enDriveId;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-8 sm:py-12 transition-colors font-bn">
      <SEO
        title="নবম-দশম শ্রেণির আপডেটেড মূল বোর্ড বই ২০২৬ PDF | SSC NCTB Textbooks — SSC Tutor AI"
        description="এনসিটিবি (NCTB) ২০২৬ শিক্ষাবর্ষের নবম-দশম শ্রেণির সকল আপডেটেড সরকারি মূল পাঠ্যবই বাংলা ও ইংরেজি ভার্সন সরাসরি অনলাইনে পড়ুন এবং PDF ডাউনলোড করুন বিনামূল্যে।"
        href="/textbooks"
        keywords="NCTB Class 9 10 Books 2026 PDF, নবম দশম শ্রেণির মূল বই ২০২৬, এসএসসি ২০২৬ নতুন বই PDF, NCTB SSC textbook download 2026, বাংলা সাহিত্য গণিত পদার্থবিজ্ঞান রসায়ন জীববিজ্ঞান মূল বই, Class 9-10 Bangla English Version Board Book"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "NCTB Class 9-10 Updated Board Textbooks (2026)",
          url: "https://ssc-tutor-ai.vercel.app/textbooks",
          description:
            "Official NCTB Class 9-10 updated 2026 board textbook PDF viewer and direct downloads for Bangla and English versions.",
          publisher: {
            "@type": "EducationalOrganization",
            name: "SSC Tutor AI",
            url: "https://ssc-tutor-ai.vercel.app",
          },
        }}
      />

      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        {/* Institutional Header Banner */}
        <div className="rounded-2xl bg-gradient-to-br from-emerald-900 via-emerald-950 to-slate-950 text-white p-5 sm:p-8 border border-emerald-700/40 shadow-md mb-6 sm:mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold mb-3">
                <Landmark className="h-3.5 w-3.5" />
                <span>অফিসিয়াল NCTB সংকলন • শিক্ষাবর্ষ 2026</span>
              </div>
              <h1 className="text-xl sm:text-3xl md:text-4xl font-black tracking-tight leading-snug">
                নবম-দশম শ্রেণির আপডেটেড মূল বোর্ড বই (PDF)
              </h1>
              <p className="mt-2 text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed">
                জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) কর্তৃক প্রকাশিত 2026 শিক্ষাবর্ষের বাংলা ও ইংরেজি ভার্সনের সকল মূল পাঠ্যবই এখান থেকেই সরাসরি পড়তে ও PDF ডাউনলোড করতে পারবে।
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                to="/subjects"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-slate-950 hover:bg-slate-100 text-xs sm:text-sm font-black shadow-sm transition-colors"
              >
                <Sparkles className="h-4 w-4 text-emerald-600" />
                <span>ডিজিটাল গাইড বই</span>
              </Link>
              <a
                href={NCTB_OFFICIAL_CLASS_9_10_PORTAL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-bold transition-colors"
              >
                <span>অফিশিয়াল NCTB সাইট</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Search & Stream Filter Bar */}
        <div className="mb-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5 bg-white dark:bg-slate-950 p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {streamTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveStream(tab.id)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-bold transition-all",
                  activeStream === tab.id
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="বইয়ের নাম বা কোড লিখো (যেমন: 136)..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>

        {/* Main 2-Column Split: Book Shelf + Embedded Live PDF Reader */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Book Selection List */}
          <aside className="lg:col-span-5 space-y-2.5">
            <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 shadow-xs">
              <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <BookMarked className="h-4 w-4 text-emerald-600" />
                  <span>পাঠ্যবই তালিকা ({filteredBooks.length}টি)</span>
                </h2>
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  নবম-দশম • 2026
                </span>
              </div>

              {filteredBooks.length === 0 ? (
                <div className="text-center py-8 text-sm text-slate-500">
                  কোনো পাঠ্যবই খুঁজে পাওয়া যায়নি।
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 max-h-[540px] lg:max-h-[680px] overflow-y-auto pr-1">
                  {filteredBooks.map((book) => {
                    const isActive = selectedBook.id === book.id;
                    return (
                      <div
                        key={book.id}
                        className={cn(
                          "rounded-xl border p-3 transition-all cursor-pointer",
                          isActive
                            ? "bg-emerald-50/90 dark:bg-emerald-950/50 border-emerald-500 shadow-xs"
                            : "bg-slate-50/60 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 hover:border-emerald-400"
                        )}
                        onClick={() => handleSelectBook(book)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                                {book.code ? `Code ${book.code}` : `#${book.sl}`}
                              </span>
                              {book.bnDriveId !== book.enDriveId && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300">
                                  BN + EN
                                </span>
                              )}
                            </div>
                            <h3 className="mt-1.5 font-extrabold text-sm text-slate-900 dark:text-white leading-snug">
                              {book.titleBn}
                            </h3>
                            <p className="text-[11px] font-sans text-slate-500 dark:text-slate-400 truncate">
                              {book.titleEn}
                            </p>
                          </div>

                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold",
                                isActive
                                  ? "bg-emerald-600 text-white"
                                  : "bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800"
                              )}
                            >
                              {isActive ? (
                                <>
                                  <CheckCircle2 className="h-3 w-3" />
                                  <span>পড়ছ</span>
                                </>
                              ) : (
                                <>
                                  <BookOpen className="h-3 w-3" />
                                  <span>পড়ো</span>
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>

          {/* Live Embedded NCTB PDF Reader */}
          <section
            ref={readerRef}
            className="lg:col-span-7 bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden scroll-mt-24"
          >
            {/* Reader Action Toolbar */}
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 mb-0.5">
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                    <span>NCTB আপডেটেড মূল বই • {version === "en" ? "English Version" : "বাংলা ভার্সন"}</span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-snug">
                    {version === "en" ? selectedBook.titleEn : selectedBook.titleBn}
                  </h2>
                </div>

                {/* Version Switcher + Reader Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  {hasSeparateEnglish && (
                    <div className="inline-flex rounded-xl bg-slate-200/70 dark:bg-slate-800 p-1">
                      <button
                        type="button"
                        onClick={() => setVersion("bn")}
                        className={cn(
                          "px-2.5 py-1 rounded-lg text-xs font-bold transition-all",
                          version === "bn"
                            ? "bg-white dark:bg-slate-950 text-emerald-700 dark:text-emerald-400 shadow-xs"
                            : "text-slate-600 dark:text-slate-300"
                        )}
                      >
                        বাংলা
                      </button>
                      <button
                        type="button"
                        onClick={() => setVersion("en")}
                        className={cn(
                          "px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1",
                          version === "en"
                            ? "bg-white dark:bg-slate-950 text-emerald-700 dark:text-emerald-400 shadow-xs"
                            : "text-slate-600 dark:text-slate-300"
                        )}
                      >
                        <Globe className="h-3 w-3" />
                        <span>English</span>
                      </button>
                    </div>
                  )}

                  <a
                    href={getDriveDownloadUrl(activeDriveId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>PDF ডাউনলোড</span>
                  </a>

                  <a
                    href={getDriveViewUrl(activeDriveId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-100 text-xs font-bold transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">নতুন ট্যাব</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setIsExpandedReader((v) => !v)}
                    title={isExpandedReader ? "স্বাভাবিক আকার" : "বড় করে দেখুন"}
                    className="hidden sm:inline-flex items-center justify-center p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-100"
                  >
                    {isExpandedReader ? (
                      <Minimize2 className="h-4 w-4" />
                    ) : (
                      <Maximize2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Study Companion Bridges */}
              {selectedBook.subjectId && (
                <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-2">
                  <Link
                    to={`/subjects/${selectedBook.subjectId}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 border border-primary-200 dark:border-primary-800 text-xs font-bold hover:bg-primary-100 transition-colors"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>এই বিষয়ের ডিজিটাল গাইড ও পরীক্ষা</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>

                  <Link
                    to={`/model-tests?mode=test_paper&subject=${encodeURIComponent(
                      selectedBook.subjectId
                    )}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 text-xs font-bold hover:bg-slate-200 transition-colors"
                  >
                    <FileText className="h-3.5 w-3.5 text-emerald-600" />
                    <span>বোর্ড টেস্ট পেপার ও সাজেশন</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Embedded Google Drive Official PDF Iframe */}
            <div className="relative bg-slate-100 dark:bg-slate-900">
              <iframe
                key={`${selectedBook.id}-${version}`}
                src={getDrivePreviewUrl(activeDriveId)}
                title={`${selectedBook.titleBn} (${version}) — NCTB 2026 PDF`}
                className={cn(
                  "w-full border-0 transition-all",
                  isExpandedReader ? "h-[82vh] min-h-[680px]" : "h-[65vh] sm:h-[720px] min-h-[460px]"
                )}
                allow="autoplay"
              />
            </div>

            <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>
                সূত্র: জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) অফিশিয়াল আর্কাইভ • 2026 শিক্ষাবর্ষ
              </span>
              <span className="font-mono">SSC TUTOR AI • ssc-tutor-ai.vercel.app</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

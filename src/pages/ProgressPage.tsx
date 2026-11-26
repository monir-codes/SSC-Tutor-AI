import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Target,
  Activity,
  FileText,
  Clock,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Award,
  Trophy,
  Star,
  Shield,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { useUserStore } from "@/store/userStore";
import { format } from "date-fns";
import { SEO } from "@/components/SEO";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export function ProgressPage() {
  const { examHistory, recentActivity, badges = [], chapterMastery = {} } = useUserStore();
  const [activeTab, setActiveTab] = useState<"mastery" | "exams" | "recent" | "badges">("mastery");

  const masteryList = useMemo(() => {
    return Object.values(chapterMastery).sort((a, b) => b.lastDate - a.lastDate);
  }, [chapterMastery]);

  const masteredCount = masteryList.filter((m) => m.mastered).length;
  const needsRevisionList = masteryList.filter((m) => !m.mastered);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const getGrade = (pct: number) => {
    if (pct >= 80) return "A+";
    if (pct >= 70) return "A";
    if (pct >= 60) return "A-";
    if (pct >= 50) return "B";
    if (pct >= 40) return "C";
    if (pct >= 33) return "D";
    return "F";
  };

  const trendData = useMemo(() => {
    return [...examHistory]
      .reverse()
      .map((exam) => ({
        date: format(exam.date, "MMM d"),
        percentage: exam.percentage,
        subject: exam.subject,
      }));
  }, [examHistory]);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-900 pb-20 font-bn">
      <SEO
        title="পড়াশোনার অগ্রগতি ও ফলাফল | Learning Analytics — SSC Tutor AI"
        description="আপনার এসএসসি অধ্যায়ভিত্তিক মাস্টারি, মডেল টেস্টের নম্বর, প্রগ্রেস ও রিভিশন পরামর্শ ট্র্যাক করুন।"
        href="/progress"
      />
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
            আমার প্রস্তুতি ও অগ্রগতি (Progress Tracker)
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            আপনার দেওয়া প্রতিটি অধ্যায় পরীক্ষা ও মডেল টেস্টের ফলাফল এখানে স্থায়ীভাবে সংরক্ষিত থাকে। ৮০%+ নম্বর না পাওয়া পর্যন্ত দুর্বল অধ্যায়গুলো রিভিশন দিন।
          </p>

          {/* Quick Overview Stats */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 p-3.5 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">মাস্টার্ড অধ্যায়</div>
              <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">
                {masteredCount}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 p-3.5 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">রিভিশন প্রয়োজন</div>
              <div className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400 font-mono mt-0.5">
                {needsRevisionList.length}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 p-3.5 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">মোট পরীক্ষা</div>
              <div className="text-xl sm:text-2xl font-black text-primary-600 dark:text-primary-400 font-mono mt-0.5">
                {examHistory.length}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 p-3.5 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">অর্জিত ব্যাজ</div>
              <div className="text-xl sm:text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono mt-0.5">
                {badges.length}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 mt-8 sm:mt-10 w-full">
        {/* Tabs */}
        <div className="flex flex-wrap gap-1 bg-slate-200/80 dark:bg-slate-800 p-1 rounded-2xl w-full max-w-xl mb-8">
          {[
            { id: "mastery", label: "অধ্যায়ভিত্তিক অগ্রগতি" },
            { id: "exams", label: "পরীক্ষার লগ" },
            { id: "recent", label: "সাম্প্রতিক পড়া" },
            { id: "badges", label: "ব্যাজসমূহ" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 min-w-[110px] py-2.5 px-2 text-xs sm:text-sm font-bold rounded-xl transition-colors ${
                activeTab === tab.id
                  ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* CHAPTER MASTERY TAB */}
        {activeTab === "mastery" && (
          <div className="space-y-6">
            {masteryList.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 px-4">
                <BookOpen className="h-12 w-12 text-primary-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  এখনো কোনো অধ্যায় পরীক্ষা দেওয়া হয়নি
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto">
                  গাইড বই থেকে যেকোনো অধ্যায় পড়ে সেটির শেষে থাকা &ldquo;ঠাডা মুখস্থ ও প্রস্তুতি পরীক্ষা&rdquo; দিলে আপনার স্কোর ও অগ্রগতি এখানে সেভ হয়ে থাকবে।
                </p>
                <Link
                  to="/subjects"
                  className="mt-6 inline-flex items-center justify-center rounded-xl bg-primary-600 px-6 py-3 text-sm font-bold text-white transition-all hover:bg-primary-700"
                >
                  ডিজিটাল গাইড ও অধ্যায় দেখুন &rarr;
                </Link>
              </div>
            ) : (
              <>
                {needsRevisionList.length > 0 && (
                  <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-4 sm:p-5 flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                      <span className="font-bold">A+ গ্যারান্টি অ্যালার্ট:</span> আপনার {needsRevisionList.length}টি অধ্যায়ে স্কোর ৮০%-এর নিচে রয়েছে। পরীক্ষায় শতভাগ প্রস্তুতির জন্য নিচে থাকা অধ্যায়গুলো আরেকবার রিভিশন দিয়ে পরীক্ষা দিন।
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  {masteryList.map((item) => (
                    <div
                      key={`${item.subjectId}:${item.chapter}`}
                      className="rounded-2xl bg-white dark:bg-slate-950 p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-bold text-primary-600 dark:text-primary-400">
                            {item.subjectName}
                          </span>
                          {item.mastered ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              <CheckCircle2 className="h-3 w-3" />
                              মাস্টার্ড (A+)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                              রিভিশন প্রয়োজন
                            </span>
                          )}
                        </div>

                        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                          {item.chapter}
                        </h3>

                        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                          <div>
                            <div className="text-slate-400 text-[10px]">সর্বোচ্চ স্কোর</div>
                            <div className="font-mono font-black text-sm text-emerald-600 dark:text-emerald-400">
                              {item.bestPercentage}% ({getGrade(item.bestPercentage)})
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-400 text-[10px]">সর্বশেষ ফলাফল</div>
                            <div className="font-mono font-bold text-sm text-slate-800 dark:text-slate-200">
                              {item.lastScore}/{item.total} ({item.lastPercentage}%)
                            </div>
                          </div>
                          <div>
                            <div className="text-slate-400 text-[10px]">মোট পরীক্ষা</div>
                            <div className="font-mono font-bold text-sm text-slate-800 dark:text-slate-200">
                              {item.attempts} বার
                            </div>
                          </div>
                        </div>

                        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                          <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>সর্বশেষ তারিখ ও সময়: {format(item.lastDate, "dd MMM yyyy, hh:mm a")}</span>
                        </div>
                      </div>

                      <Link
                        to={`/subjects/${item.subjectId}?chapter=${encodeURIComponent(item.chapter)}`}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-primary-50 dark:hover:bg-primary-950/50 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 hover:text-primary-700 border border-slate-200 dark:border-slate-800 transition-colors"
                      >
                        <span>গাইড পড়ুন ও আবার পরীক্ষা দিন</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>

                {/* Full Exam Timeline with Exact Date, Time & Results */}
                {examHistory.length > 0 && (
                  <div className="mt-8 bg-white dark:bg-slate-950 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                        <Target className="h-4 w-4 text-primary-600" />
                        <span>সকল পরীক্ষার সময়সূচি ও ফলাফল (মোট {examHistory.length}টি পরীক্ষা)</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("exams")}
                        className="text-xs font-bold text-primary-600 dark:text-primary-400 hover:underline"
                      >
                        বিস্তারিত গ্রাফ দেখুন &rarr;
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {examHistory.slice(0, 10).map((exam) => (
                        <div
                          key={exam.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 text-xs sm:text-sm"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white truncate">
                              {exam.subject} {exam.chapter ? `• ${exam.chapter}` : ""}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                              তারিখ ও সময়: {format(exam.date, "dd MMM yyyy, hh:mm a")} • ব্যয়িত সময়: {formatTime(exam.timeTaken)}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                              {exam.score}/{exam.total}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-black font-mono ${
                                exam.percentage >= 80
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                                  : exam.percentage >= 50
                                  ? "bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300"
                                  : "bg-red-100 text-red-700 dark:bg-red-950/70 dark:text-red-300"
                              }`}
                            >
                              {exam.percentage}% ({getGrade(exam.percentage)})
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* EXAM LOGS TAB */}
        {activeTab === "exams" && (
          <div className="space-y-8">
            {examHistory.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800">
                <Target className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">এখনো কোনো পরীক্ষা দেওয়া হয়নি</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-2">
                  প্র্যাকটিস বা অধ্যায় মাস্টারি পরীক্ষা দিয়ে স্কোর ট্র্যাক করা শুরু করুন।
                </p>
                <Link
                  to="/subjects"
                  className="mt-6 inline-flex items-center justify-center rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-primary-500"
                >
                  গাইড ও পরীক্ষা শুরু করুন
                </Link>
              </div>
            ) : (
              <>
                {trendData.length > 1 && (
                  <div className="bg-white dark:bg-slate-950 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
                      পারফরম্যান্স গ্রাফ (Performance Trend)
                    </h3>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trendData}>
                          <defs>
                            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.3} vertical={false} />
                          <XAxis
                            dataKey="date"
                            stroke="#94a3b8"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            dy={10}
                          />
                          <YAxis
                            stroke="#94a3b8"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            dx={-10}
                            domain={[0, 100]}
                            tickFormatter={(value) => `${value}%`}
                          />
                          <Tooltip
                            contentStyle={{
                              borderRadius: "12px",
                              border: "1px solid #334155",
                              boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.2)",
                              backgroundColor: "#0f172a",
                              color: "#ffffff",
                            }}
                            itemStyle={{ color: "#38bdf8", fontWeight: "bold" }}
                            formatter={(value: number) => [`${value}%`, "Score"]}
                          />
                          <Area
                            type="monotone"
                            dataKey="percentage"
                            stroke="#2563eb"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorScore)"
                            activeDot={{ r: 6, strokeWidth: 0, fill: "#2563eb" }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">সকল পরীক্ষার ইতিহাস</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {examHistory.map((exam) => (
                    <div
                      key={exam.id}
                      className="bg-white dark:bg-slate-950 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <span
                          className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            exam.type === "model_test"
                              ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                              : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                          }`}
                        >
                          {exam.type === "model_test" ? "বোর্ড মডেল টেস্ট" : "অধ্যায় / প্র্যাকটিস পরীক্ষা"}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium font-mono">
                          {format(exam.date, "dd MMM yyyy, hh:mm a")}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{exam.subject}</h3>
                      {exam.chapter && (
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{exam.chapter}</p>
                      )}

                      <div className="grid grid-cols-3 gap-4 mb-6 mt-auto">
                        <div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">নম্বর</div>
                          <div className="text-lg font-bold font-mono text-slate-900 dark:text-white">
                            {exam.score}/{exam.total}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">ফলাফল ও গ্রেড</div>
                          <div
                            className={`text-lg font-bold font-mono ${
                              exam.percentage >= 80
                                ? "text-green-600 dark:text-green-400"
                                : exam.percentage >= 60
                                ? "text-blue-600 dark:text-blue-400"
                                : exam.percentage >= 40
                                ? "text-orange-600 dark:text-orange-400"
                                : "text-red-600 dark:text-red-400"
                            }`}
                          >
                            {exam.percentage}% ({getGrade(exam.percentage)})
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">সময়</div>
                          <div className="text-lg font-bold font-mono text-slate-900 dark:text-white flex items-center">
                            <Clock className="h-4 w-4 mr-1 text-slate-400" />
                            {formatTime(exam.timeTaken)}
                          </div>
                        </div>
                      </div>

                      <Link
                        to={exam.type === "model_test" ? "/model-tests" : "/subjects"}
                        className="w-full flex items-center justify-center py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      >
                        <RotateCcw className="h-4 w-4 mr-2" />
                        আবার অনুশীলন করুন
                      </Link>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* RECENT ACTIVITY TAB */}
        {activeTab === "recent" && (
          <div className="space-y-4">
            {recentActivity.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800">
                <Activity className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">সাম্প্রতিক কোনো কার্যক্রম নেই</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-2">
                  বিভিন্ন বিষয় ও গাইড পড়লে সেগুলো এখানে সংরক্ষিত হবে।
                </p>
              </div>
            ) : (
              recentActivity.map((activity) => (
                <Link
                  key={activity.id}
                  to={activity.url}
                  className="flex items-center justify-between p-4 bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-primary-300 dark:hover:border-primary-600 hover:shadow-md transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl group-hover:bg-primary-50 dark:group-hover:bg-primary-900/30 transition-colors">
                      {activity.type === "subject" && <BookOpen className="h-5 w-5 text-blue-500" />}
                      {activity.type === "chapter" && <FileText className="h-5 w-5 text-indigo-500" />}
                      {activity.type === "chat" && <Activity className="h-5 w-5 text-primary-500" />}
                      {activity.type === "practice" && <Target className="h-5 w-5 text-emerald-500" />}
                      {activity.type === "model_test" && <Target className="h-5 w-5 text-purple-500" />}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white group-hover:text-primary-700 dark:group-hover:text-primary-400 transition-colors">
                        {activity.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 capitalize font-mono">
                        {activity.type.replace("_", " ")} • {format(activity.viewedAt, "MMM d, h:mm a")}
                      </p>
                    </div>
                  </div>
                  <div className="text-slate-300 dark:text-slate-500 group-hover:text-primary-500 transition-colors pr-2">
                    <ArrowRight className="h-5 w-5" />
                  </div>
                </Link>
              ))
            )}
          </div>
        )}

        {/* BADGES TAB */}
        {activeTab === "badges" && (
          <div className="space-y-4">
            {badges.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800">
                <Shield className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">এখনো কোনো ব্যাজ অর্জিত হয়নি</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-2">
                  অধ্যায় মাস্টারি ও মডেল টেস্টে উচ্চ নম্বর পেয়ে ব্যাজ অর্জন করুন!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {badges.map((badge) => (
                  <div
                    key={badge.id}
                    className="bg-white dark:bg-slate-950 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center text-center"
                  >
                    <div className="mb-4 p-4 rounded-full bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400">
                      {badge.icon === "Award" && <Award className="h-10 w-10" />}
                      {badge.icon === "Trophy" && <Trophy className="h-10 w-10" />}
                      {badge.icon === "Star" && <Star className="h-10 w-10" />}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{badge.name}</h3>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{badge.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

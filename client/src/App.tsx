import  { useMemo, useState } from "react";
import {
  FileText,
  Sparkles,
  Download,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  DollarSign,
  Users,
  Clock,
  ShieldCheck,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
} from "lucide-react";
import type { BriefAnalysisResponse } from "./types";

const PRESETS = [
  {
    label: "Vague Website",
    text: "Hi! We need a modern business website built quickly. We definitely need login and signup ASAP. Also a contact form and basic SEO setup. Let's launch soon.",
  },
  {
    label: "Urgent MVP",
    text: "Need a web app MVP in 3 weeks where freelancers can post gigs, clients can book calls, and users pay online. Keep the UI clean and modern.",
  },
  {
    label: "Incomplete Brief",
    text: "Can you build a dashboard for our retail shop with inventory tracking and analytics? We want it fast and easy to use on mobile.",
  },
];

type TabKey =
  | "blueprint"
  | "clarifications"
  | "feasibility"
  | "recommendations"
  | "budget_team";

export function App() {
  const [projectRequest, setProjectRequest] = useState(PRESETS[0].text);
  const [hourlyRate, setHourlyRate] = useState(55);
  const [activeQuote, setActiveQuote] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("blueprint");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [data, setData] = useState<BriefAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (includeAnswers = false) => {
    setLoading(true);
    setError(null);

    try {
      const resolvedAnswers =
        includeAnswers && data
          ? data.clarificationQuestions.map((q) => ({
              question: q.question,
              answer: answers[q.id] || "",
            }))
          : [];

      const res = await fetch("http://localhost:5000/api/brief/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectRequest,
          hourlyRate,
          resolvedAnswers,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || "Analysis failed");
      }

      setData(payload);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // Highlight exact verified quote inside the client request text
  const renderedRequestText = useMemo(() => {
    if (!activeQuote) return projectRequest;
    const idx = projectRequest.toLowerCase().indexOf(activeQuote.toLowerCase());
    if (idx === -1) return projectRequest;

    const before = projectRequest.slice(0, idx);
    const match = projectRequest.slice(idx, idx + activeQuote.length);
    const after = projectRequest.slice(idx + activeQuote.length);

    return (
      <>
        {before}
        <mark className="bg-amber-200 text-slate-950 px-1 py-0.5 rounded font-medium">
          {match}
        </mark>
        {after}
      </>
    );
  }, [projectRequest, activeQuote]);

  const badgeStyle = (status: "CONFIRMED" | "UNCLEAR" | "MISSING") => {
    if (status === "CONFIRMED")
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    if (status === "UNCLEAR")
      return "bg-amber-100 text-amber-800 border-amber-200";
    return "bg-rose-100 text-rose-800 border-rose-200";
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="no-print sticky top-0 z-20 bg-white border-b border-slate-200 px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold">
            BR
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg tracking-tight">BriefReady</h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium">
                Team Async Await
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Client Request → Scope, Feasibility, Recommendations, Timeline, Team & Budget PDF
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-600 flex items-center gap-1.5 bg-slate-100 px-2.5 py-1.5 rounded-lg">
            Rate ($/hr):
            <input
              type="number"
              min={15}
              max={250}
              value={hourlyRate}
              onChange={(e) => setHourlyRate(Number(e.target.value) || 55)}
              className="w-14 bg-white border border-slate-300 rounded px-1.5 py-0.5 text-xs font-semibold"
            />
          </label>

          {data && (
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-3.5 py-2 rounded-lg transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export PDF Blueprint
            </button>
          )}
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Input + Presets + Evidence */}
        <section className="no-print lg:col-span-5 space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-base flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                01. Client Request Input
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => {
                      setProjectRequest(preset.text);
                      setActiveQuote(null);
                    }}
                    className="text-xs px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={5}
              value={projectRequest}
              onChange={(e) => setProjectRequest(e.target.value)}
              placeholder="Paste raw client email, message, or rough project notes..."
              className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            {/* Verified Quote Preview */}
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs leading-relaxed text-slate-700">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
                Live Quote Inspector {activeQuote ? `(Highlighted: "${activeQuote}")` : "(Click any badge below)"}
              </div>
              <div>{renderedRequestText}</div>
            </div>

            {error && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3">
                {error}
              </div>
            )}

            <button
              onClick={() => handleAnalyze(false)}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-medium text-sm py-2.5 px-4 rounded-lg transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {loading ? "Analyzing Request..." : "Generate Full Blueprint"}
            </button>
          </div>

          {/* Evidence Classification */}
          {data && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">
                  Evidence Check (Exact Quotes Verified)
                </h3>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100">
                  Readiness: {data.readinessScore ?? 0}%
                </span>
              </div>

              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {data.evidence.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setActiveQuote(item.quote || null)}
                    className={`p-3 rounded-lg border text-xs space-y-1 transition ${
                      item.quote ? "cursor-pointer hover:border-indigo-300" : ""
                    } border-slate-200 bg-slate-50/60`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${badgeStyle(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                      <span className="text-slate-500 font-medium">
                        {item.topic}
                      </span>
                    </div>
                    {item.quote && (
                      <div className="text-slate-900 font-medium bg-amber-50 border border-amber-200/70 px-2 py-1 rounded">
                        "{item.quote}"
                      </div>
                    )}
                    <p className="text-slate-600">{item.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Full Blueprint & Tabs */}
        <section className="lg:col-span-7 space-y-4">
          {!data ? (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center space-y-2">
              <p className="font-semibold text-slate-700">
                No Blueprint Generated Yet
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Click <strong>Generate Full Blueprint</strong> on the left to get
                Confirmed/Unclear/Missing breakdown, clarification questions,
                feasibility, recommendations, timeline, team size, and budget—ready
                to export as PDF.
              </p>
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="no-print flex flex-wrap gap-2 bg-white p-2 rounded-xl border border-slate-200">
                {(
                  [
                    ["blueprint", "Full Blueprint (PDF View)"],
                    ["clarifications", `Questions (${data.clarificationQuestions.length})`],
                    ["feasibility", "Feasibility & Risks"],
                    ["recommendations", "Do's & Don'ts"],
                    ["budget_team", "Budget, Timeline & Team"],
                  ] as Array<[TabKey, string]>
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`text-xs font-medium px-3 py-2 rounded-lg transition cursor-pointer ${
                      activeTab === key
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* TAB: CLARIFICATIONS */}
              {activeTab === "clarifications" && (
                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-base">
                        Clarification Questions & Live Re-Check
                      </h3>
                      <p className="text-xs text-slate-500">
                        Enter sample client answers and click Re-Analyze to update scope & readiness.
                      </p>
                    </div>
                    <button
                      onClick={() => handleAnalyze(true)}
                      disabled={loading}
                      className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium px-3 py-2 rounded-lg cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Re-Analyze with Answers
                    </button>
                  </div>

                  <div className="space-y-3">
                    {data.clarificationQuestions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="p-3.5 rounded-lg border border-slate-200 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium text-slate-900">
                            {idx + 1}. {q.question}
                          </p>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {q.priority}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{q.whyItMatters}</p>
                        <input
                          type="text"
                          value={answers[q.id] || ""}
                          onChange={(e) =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.id]: e.target.value,
                            }))
                          }
                          placeholder="Type client answer here (optional)..."
                          className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: FEASIBILITY */}
              {activeTab === "feasibility" && (
                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-base flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      Feasibility & Risk Assessment
                    </h3>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {data.feasibility.rating} ({data.feasibility.score}/100)
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{data.feasibility.summary}</p>
                  <div className="space-y-2.5">
                    {data.feasibility.risks.map((r, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1"
                      >
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          Risk: {r.risk}
                        </div>
                        <div className="text-slate-600">
                          <strong>Mitigation:</strong> {r.mitigation}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: RECOMMENDATIONS */}
              {activeTab === "recommendations" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                    <h3 className="font-semibold text-sm text-emerald-800 flex items-center gap-1.5">
                      <ThumbsUp className="w-4 h-4" />
                      Recommended (What Works Best)
                    </h3>
                    {data.recommendations.recommendedToDo.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-100 text-xs space-y-1"
                      >
                        <div className="font-semibold text-slate-900">
                          {item.title}
                        </div>
                        <p className="text-slate-600">{item.reason}</p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                    <h3 className="font-semibold text-sm text-rose-800 flex items-center gap-1.5">
                      <ThumbsDown className="w-4 h-4" />
                      Avoid or Defer (Protect Scope & Budget)
                    </h3>
                    {data.recommendations.avoidOrDefer.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-rose-50/50 border border-rose-100 text-xs space-y-1"
                      >
                        <div className="font-semibold text-slate-900">
                          {item.title}
                        </div>
                        <p className="text-slate-600">{item.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: BUDGET, TIMELINE & TEAM */}
              {activeTab === "budget_team" && (
                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <DollarSign className="w-3.5 h-3.5" /> Estimated Budget
                      </div>
                      <div className="text-lg font-bold text-slate-900 mt-1">
                        {data.timelineAndBudget.totalBudgetRange}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {data.timelineAndBudget.hourlyRateAssumed}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Timeline & Effort
                      </div>
                      <div className="text-lg font-bold text-slate-900 mt-1">
                        {data.timelineAndBudget.totalDuration}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {data.timelineAndBudget.totalHoursRange}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> Suggested Team
                      </div>
                      <div className="text-lg font-bold text-slate-900 mt-1">
                        {data.teamComposition.length} Roles
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Infra: {data.timelineAndBudget.recurringInfraCost}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <h4 className="font-semibold text-sm">Phases & Cost Breakdown</h4>
                    {data.timelineAndBudget.phases.map((ph, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-lg border border-slate-200 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap justify-between font-semibold text-slate-900">
                          <span>
                            {ph.phaseName} ({ph.duration})
                          </span>
                          <span>
                            {ph.costRange} • {ph.hoursRange}
                          </span>
                        </div>
                        <p className="text-slate-600">
                          Deliverables: {ph.deliverables.join(", ")}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">Recommended Team</h4>
                    {data.teamComposition.map((member, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs flex flex-wrap justify-between gap-2"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">
                            {member.role} ({member.allocation})
                          </div>
                          <div className="text-slate-600">
                            {member.responsibilities}
                          </div>
                        </div>
                        <div className="font-semibold text-slate-700">
                          ~{member.estimatedHours} hrs
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* FULL BLUEPRINT REPORT (PDF PRINT TARGET) */}
              {activeTab === "blueprint" && (
                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6 shadow-xs">
                  <div className="border-b border-slate-200 pb-4 flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                        Project Specification & Feasibility Blueprint
                      </span>
                      <h2 className="text-2xl font-bold text-slate-900 mt-1">
                        {data.projectTitle}
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Prepared by BriefReady • Readiness Score:{" "}
                        {data.readinessScore ?? 0}% • Feasibility:{" "}
                        {data.feasibility.rating} ({data.feasibility.score}/100)
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-500">Estimated Budget</div>
                      <div className="text-lg font-bold text-emerald-700">
                        {data.timelineAndBudget.totalBudgetRange}
                      </div>
                      <div className="text-xs text-slate-500">
                        {data.timelineAndBudget.totalDuration} (
                        {data.timelineAndBudget.totalHoursRange})
                      </div>
                    </div>
                  </div>

                  {/* Overview */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="font-semibold text-slate-500 block">GOAL</span>
                      <span className="text-slate-800">{data.overview.goal}</span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="font-semibold text-slate-500 block">
                        TARGET AUDIENCE
                      </span>
                      <span className="text-slate-800">
                        {data.overview.targetAudience}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="font-semibold text-slate-500 block">
                        PRIMARY DELIVERABLE
                      </span>
                      <span className="text-slate-800">
                        {data.overview.primaryDeliverable}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="font-semibold text-slate-500 block">
                        SUCCESS METRIC
                      </span>
                      <span className="text-slate-800">
                        {data.overview.successMetric}
                      </span>
                    </div>
                  </div>

                  {/* Scope */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50/40">
                      <h4 className="font-semibold text-emerald-900 mb-1.5 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed Scope
                      </h4>
                      <ul className="list-disc pl-4 space-y-1 text-slate-700">
                        {data.scope.confirmedDeliverables.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-3 rounded-lg border border-amber-200 bg-amber-50/40">
                      <h4 className="font-semibold text-amber-900 mb-1.5 flex items-center gap-1">
                        <HelpCircle className="w-3.5 h-3.5" /> To Be Confirmed
                      </h4>
                      <ul className="list-disc pl-4 space-y-1 text-slate-700">
                        {data.scope.toBeConfirmed.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
                      <h4 className="font-semibold text-slate-800 mb-1.5">
                        Out of Scope / Assumptions
                      </h4>
                      <ul className="list-disc pl-4 space-y-1 text-slate-700">
                        {data.scope.outOfScopeAssumptions.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Recommendations Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg border border-slate-200">
                      <h4 className="font-semibold text-emerald-800 mb-1.5">
                        What Would Work Best
                      </h4>
                      <ul className="space-y-1.5">
                        {data.recommendations.recommendedToDo.map((r, i) => (
                          <li key={i}>
                            <strong>{r.title}:</strong> {r.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-3 rounded-lg border border-slate-200">
                      <h4 className="font-semibold text-rose-800 mb-1.5">
                        What to Avoid / Defer
                      </h4>
                      <ul className="space-y-1.5">
                        {data.recommendations.avoidOrDefer.map((r, i) => (
                          <li key={i}>
                            <strong>{r.title}:</strong> {r.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Budget, Timeline & Team */}
                  <div className="border-t border-slate-200 pt-4 space-y-3 text-xs">
                    <h4 className="font-semibold text-sm text-slate-900">
                      Budget, Timeline & Team Plan
                    </h4>
                    <p className="text-slate-700">
                      <strong>Total Budget:</strong>{" "}
                      {data.timelineAndBudget.totalBudgetRange} (
                      {data.timelineAndBudget.hourlyRateAssumed}) •{" "}
                      <strong>Infra:</strong>{" "}
                      {data.timelineAndBudget.recurringInfraCost} •{" "}
                      <strong>Duration:</strong>{" "}
                      {data.timelineAndBudget.totalDuration} (
                      {data.timelineAndBudget.totalHoursRange})
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {data.timelineAndBudget.phases.map((p, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded bg-slate-50 border border-slate-200"
                        >
                          <div className="font-semibold">
                            {p.phaseName} — {p.costRange}
                          </div>
                          <div className="text-slate-600">
                            {p.duration} ({p.hoursRange})
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="text-slate-700">
                      <strong>Team:</strong>{" "}
                      {data.teamComposition
                        .map(
                          (t) => `${t.role} (${t.allocation}, ~${t.estimatedHours}h)`
                        )
                        .join(" • ")}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
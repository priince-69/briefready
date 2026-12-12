import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FileDown,
  FileSpreadsheet,
  Presentation,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { ClientQuestionsSection } from "@/components/analysis/ClientQuestionsSection";
import { CompletenessScoreCard } from "@/components/analysis/CompletenessScoreCard";
import { DeliverablesChecklist } from "@/components/analysis/DeliverablesChecklist";
import { HighlightedRequestPreview } from "@/components/analysis/HighlightedRequestPreview";
import { RequirementTabs } from "@/components/analysis/RequirementTabs";
import { VagueLanguageSection } from "@/components/analysis/VagueLanguageSection";
import { EditableBriefSection } from "@/components/brief/EditableBriefSection";
import { ProjectStatusBadge } from "@/components/common/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { reportService } from "@/services/report.service";
import { formatDateTime } from "@/utils/formatters";
import type {
  DeliverableItem,
  EditableProjectBrief,
  ProjectAnalysis,
} from "@/types/analysis.types";

interface AnalysisWorkspaceProps {
  analysis: ProjectAnalysis;
  onUpdateDeliverables: (items: DeliverableItem[]) => Promise<void>;
  onUpdateBrief: (brief: EditableProjectBrief) => Promise<void>;
  onReanalyze?: () => Promise<void>;
  isReanalyzing?: boolean;
}

export function AnalysisWorkspace({
  analysis,
  onUpdateDeliverables,
  onUpdateBrief,
  onReanalyze,
  isReanalyzing = false,
}: AnalysisWorkspaceProps) {
  const navigate = useNavigate();
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const handleDownloadPdf = async () => {
    setIsDownloadingPdf(true);
    try {
      await reportService.fetchReportData(analysis._id);
      reportService.downloadPdfReport(analysis);
      toast.success("PDF report downloaded");
    } catch {
      reportService.downloadPdfReport(analysis);
      toast.success("PDF report downloaded");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleGeneratePresentation = () => {
    const payload = reportService.buildPresentationPayload(analysis);
    navigate(`/presentation/${analysis._id}`, {
      state: { presentation: payload },
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
              {analysis.title}
            </h1>
            <ProjectStatusBadge status={analysis.status} />
            {analysis.sourceChannel && (
              <Badge variant="neutral">{analysis.sourceChannel}</Badge>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Completeness Score:{" "}
            <strong className="text-[#0F172A]">
              {analysis.completenessScore}/100
            </strong>{" "}
            · Last updated {formatDateTime(analysis.updatedAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onReanalyze && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => void onReanalyze()}
              isLoading={isReanalyzing}
            >
              <RefreshCw className="h-4 w-4" />
              Re-run Analysis
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => void handleDownloadPdf()}
            isLoading={isDownloadingPdf}
          >
            <FileDown className="h-4 w-4" />
            Download PDF Report
          </Button>
          <Link to={`/report/${analysis._id}`}>
            <Button type="button" variant="secondary" size="md">
              <FileSpreadsheet className="h-4 w-4" />
              Feasibility Proposal
            </Button>
          </Link>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleGeneratePresentation}
          >
            <Presentation className="h-4 w-4" />
            Generate Presentation
          </Button>
        </div>
      </div>

      {/* A. Project Completeness Score */}
      <CompletenessScoreCard
        score={analysis.completenessScore}
        confirmedCount={analysis.confirmedRequirements.length}
        unclearCount={analysis.unclearRequirements.length}
        missingCount={analysis.missingInformation.length}
      />

      {/* Original Request Reference (Unmodified) */}
      <Card>
        <CardHeader>
          <CardTitle>Original Client Request</CardTitle>
          <CardDescription>
            Preserved verbatim with detected confirmed, unclear, and vague
            phrases highlighted.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <HighlightedRequestPreview
            originalRequest={analysis.originalRequest}
            highlightedPhrases={analysis.highlightedPhrases}
            showHighlights
          />
        </CardContent>
      </Card>

      {/* B. Requirement Analysis (3 Tabs) */}
      <RequirementTabs
        confirmed={analysis.confirmedRequirements}
        unclear={analysis.unclearRequirements}
        missing={analysis.missingInformation}
      />

      {/* C. Vague Language Detection */}
      <VagueLanguageSection items={analysis.vagueLanguage} />

      {/* D. Deliverables Checklist & E. Client Questions */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <DeliverablesChecklist
            items={analysis.deliverablesChecklist}
            onSaveChecklist={onUpdateDeliverables}
          />
        </div>
        <div className="xl:col-span-6">
          <ClientQuestionsSection questions={analysis.clientQuestions} />
        </div>
      </div>

      {/* F. Editable Project Brief */}
      <EditableBriefSection
        brief={analysis.projectBrief}
        onSaveBrief={onUpdateBrief}
        analysisId={analysis._id}
      />
    </div>
  );
}

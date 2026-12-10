import type { FeasibilityReportData } from '@/types/report.types'

export function buildEditableMarkdownReport(report: FeasibilityReportData): string {
  const sym = report.budgetEstimation.currencySymbol
  const money = (v: number) => `${sym}${v.toLocaleString('en-US')}`
  const esc = (s: string) => s.replace(/\|/g, '\\|').replace(/\n+/g, ' ')

  const lines: string[] = []

  lines.push(`# ${report.cover.documentTitle}`)
  lines.push(`**Prepared by:** ${report.cover.preparedBy}  `)
  lines.push(`**Project Name:** ${report.cover.projectName}  `)
  lines.push(`**Client Name:** ${report.cover.clientName}  `)
  lines.push(`**Date:** ${report.cover.generatedDate}  `)
  lines.push(`**Version:** ${report.cover.version}  `)
  lines.push(``)
  lines.push(`> ${report.cover.confidentialityNotice}`)
  lines.push(``)
  lines.push(`---`)
  lines.push(``)

  // Section 02
  lines.push(`## SECTION 02 – EXECUTIVE SUMMARY`)
  lines.push(`- **Client Objective:** ${report.executiveSummary.clientObjective}`)
  lines.push(`- **Problem Addressed:** ${report.executiveSummary.problemAddressed}`)
  lines.push(`- **Proposed Solution:** ${report.executiveSummary.proposedSolution}`)
  lines.push(`- **Project Complexity:** ${report.executiveSummary.projectComplexity}`)
  lines.push(`- **Overall Feasibility:** ${report.executiveSummary.overallFeasibility}`)
  lines.push(`- **Estimated Development Budget:** ${report.executiveSummary.estimatedBudgetRange}`)
  lines.push(`- **Estimated Delivery Timeline:** ${report.executiveSummary.estimatedTimelineRange}`)
  lines.push(``)
  lines.push(`### Key Deliverables`)
  report.executiveSummary.keyDeliverables.forEach((d) => lines.push(`- ${d}`))
  lines.push(``)
  lines.push(`### Major Unresolved Decisions`)
  report.executiveSummary.majorUnresolvedDecisions.forEach((q) => lines.push(`- ${q}`))
  lines.push(``)
  lines.push(`**Executive Recommendation:** ${report.executiveSummary.executiveRecommendation}`)
  lines.push(``)

  // Section 03
  lines.push(`## SECTION 03 – ORIGINAL REQUEST & AI INTERPRETATION`)
  lines.push(`### Original Client Request (Unmodified)`)
  lines.push(`> ${report.analysisSource.originalRequest}`)
  lines.push(``)
  lines.push(`### A. Confirmed Requirements [CLIENT CONFIRMED]`)
  lines.push(`| Status | Requirement | Category | Supporting Quotation |`)
  lines.push(`|---|---|---|---|`)
  report.analysisSource.confirmedRequirements.forEach((r) => {
    lines.push(`| CONFIRMED | **${esc(r.title)}** — ${esc(r.description)} | ${r.category} | "${esc(r.quotedEvidence)}" |`)
  })
  lines.push(``)
  lines.push(`### B. Unclear Requirements & Ambiguous Terminology [AI ANALYSIS]`)
  lines.push(`| Status | Statement / Term | Supporting Quote | Clarification Needed |`)
  lines.push(`|---|---|---|---|`)
  report.analysisSource.unclearRequirements.forEach((u) => {
    lines.push(`| UNCLEAR | ${esc(u.statement)} (${u.category}) | "${esc(u.quotedPhrase)}" | ${esc(u.reasonForClarification)} |`)
  })
  report.analysisSource.vagueLanguage.forEach((v) => {
    lines.push(`| UNCLEAR | Vague term: "${esc(v.word)}" | "${esc(v.contextQuote)}" | ${esc(v.whyClarificationNeeded)} Ask: ${esc(v.suggestedFollowUp)} |`)
  })
  lines.push(``)
  lines.push(`### C. Missing Information [AI ANALYSIS]`)
  lines.push(`| Status | Category | Missing Decision | Impact |`)
  lines.push(`|---|---|---|---|`)
  report.analysisSource.missingInformation.forEach((m) => {
    lines.push(`| MISSING | ${m.category} | ${esc(m.item)} | ${esc(m.impact)} |`)
  })
  lines.push(``)

  // Section 04
  lines.push(`## SECTION 04 – PROJECT COMPLETENESS SCORE`)
  lines.push(`**Overall Readiness Score:** ${report.completenessAssessment.overallScore}/100 ${report.completenessAssessment.isPreliminary ? '(Preliminary)' : ''}`)
  lines.push(``)
  lines.push(`${report.completenessAssessment.methodologyExplanation}`)
  lines.push(``)
  lines.push(`> ${report.completenessAssessment.disclaimer}`)
  lines.push(``)
  lines.push(`| Category | Score | Status | Notes |`)
  lines.push(`|---|---|---|---|`)
  report.completenessAssessment.categoryScores.forEach((c) => {
    lines.push(`| ${c.category} | ${c.score}/100 | ${c.status} | ${esc(c.notes)} |`)
  })
  lines.push(``)

  // Section 05
  lines.push(`## SECTION 05 – PROJECT SCOPE & FEATURE BREAKDOWN`)
  lines.push(`| Group | Origin | Feature | Description | Business Value | Priority | Status |`)
  lines.push(`|---|---|---|---|---|---|---|`)
  report.scopeBreakdown.forEach((f) => {
    lines.push(`| ${f.group} | ${f.origin} | ${esc(f.name)} | ${esc(f.description)} | ${esc(f.businessValue)} | ${f.priority} | ${f.status} |`)
  })
  lines.push(``)

  // Section 06
  lines.push(`## SECTION 06 – PROPOSED SOLUTION`)
  lines.push(report.proposedSolution.overview)
  lines.push(``)
  lines.push(`**AI Suitability Note:** ${report.proposedSolution.aiUsageDecision}`)
  lines.push(``)
  lines.push(`### How the System Works`)
  report.proposedSolution.howItWorks.forEach((h) => lines.push(`- ${h}`))
  lines.push(``)
  lines.push(`### Main User Journeys`)
  report.proposedSolution.userJourneys.forEach((j) => lines.push(`- ${j}`))
  lines.push(``)
  lines.push(`### Workflow`)
  report.proposedSolution.workflowSteps.forEach((w) => lines.push(`- **${w.step} (${w.actor}):** ${w.detail}`))
  lines.push(``)

  // Section 07
  lines.push(`## SECTION 07 – TECHNICAL REQUIREMENTS & TECHNOLOGY STACK`)
  lines.push(`| Layer | Classification | Proposed Technology | Purpose | Reason for Selection | Cost / Licensing |`)
  lines.push(`|---|---|---|---|---|---|`)
  report.technicalAssessment.stackTable.forEach((t) => {
    lines.push(`| ${t.layer} | ${t.classification} | ${esc(t.proposedTechnology)} | ${esc(t.purpose)} | ${esc(t.reasonForSelection)} | ${esc(t.costOrLicensing)} |`)
  })
  lines.push(``)
  lines.push(`- **Minimum Infrastructure:** ${report.technicalAssessment.minimumInfrastructure}`)
  lines.push(`- **Browser & Device Compatibility:** ${report.technicalAssessment.browserDeviceCompatibility}`)
  lines.push(`- **Performance Considerations:** ${report.technicalAssessment.performanceConsiderations}`)
  lines.push(`- **Scalability Requirements:** ${report.technicalAssessment.scalabilityRequirements}`)
  lines.push(`- **Data Security & Privacy:** ${report.technicalAssessment.dataSecurityPrivacy}`)
  lines.push(`- **Third-Party Dependencies:** ${report.technicalAssessment.thirdPartyDependencies}`)
  lines.push(``)

  // Section 08
  lines.push(`## SECTION 08 – FEASIBILITY ANALYSIS`)
  lines.push(`| Dimension | Rating | Assessment & Reasoning | Limitations | Mitigation |`)
  lines.push(`|---|---|---|---|---|`)
  report.feasibilityAnalysis.forEach((d) => {
    lines.push(`| ${d.dimension} | ${d.rating} | ${esc(d.assessment)} ${esc(d.supportingReasoning)} | ${esc(d.potentialLimitations)} | ${esc(d.mitigationStrategy)} |`)
  })
  lines.push(``)

  // Section 09
  lines.push(`## SECTION 09 – PROFESSIONAL BUDGET ESTIMATION`)
  lines.push(`- **Currency & Rate Assumptions:** ${report.budgetEstimation.rateAssumptions}`)
  lines.push(`- **Status:** ${report.budgetEstimation.isProvisional ? 'Provisional Estimate (Not a Binding Quotation)' : 'Scoped Estimate'}`)
  lines.push(`- **Taxes:** ${report.budgetEstimation.taxNote}`)
  lines.push(``)
  lines.push(`| Component | Origin | Effort (Hrs / Days) | Minimum MVP | Recommended | Extended |`)
  lines.push(`|---|---|---|---|---|---|`)
  report.budgetEstimation.components.forEach((c) => {
    lines.push(`| ${esc(c.component)} | ${c.origin} | ${c.estimatedHours}h (${c.estimatedDays}d) | ${money(c.minimumCost)} | ${money(c.recommendedCost)} | ${money(c.extendedCost)} |`)
  })
  lines.push(``)
  lines.push(`### Scenario Totals (With Contingency & Third-Party Allowance)`)
  lines.push(`| Scenario | Total Hours | Labor | Contingency | 3rd-Party Buffer | Total Estimate | Confidence |`)
  lines.push(`|---|---|---|---|---|---|---|`)
  report.budgetEstimation.scenarios.forEach((s) => {
    lines.push(`| ${s.name} | ${s.totalHours}h | ${money(s.laborCost)} | ${money(s.contingencyAmount)} (${s.contingencyPercent}%) | ${money(s.thirdPartyAllowance)} | **${money(s.totalEstimatedCost)}** | ${s.confidence} |`)
  })
  lines.push(``)
  lines.push(`### Excluded Expenses`)
  report.budgetEstimation.excludedExpenses.forEach((e) => lines.push(`- ${e}`))
  lines.push(``)

  // Section 10
  lines.push(`## SECTION 10 – DEVELOPMENT TIMELINE & MAXIMUM DELIVERY ESTIMATION`)
  lines.push(`${report.timelineEstimation.teamAssumptions} ${report.timelineEstimation.parallelWorkNotes}`)
  lines.push(``)
  lines.push(`| Phase | Activities | Deliverables | Opt / Real / Max | Dependencies | Approval Gate |`)
  lines.push(`|---|---|---|---|---|---|`)
  report.timelineEstimation.phases.forEach((p) => {
    lines.push(`| ${p.phaseNumber}. ${p.phaseName} | ${esc(p.activities)} | ${esc(p.deliverables)} | ${p.optimisticDays}d / ${p.realisticDays}d / ${p.maxPlanningDays}d | ${esc(p.dependencies)} | ${esc(p.approvalRequired)} |`)
  })
  lines.push(``)
  lines.push(`### Timeline Scenarios`)
  report.timelineEstimation.scenarios.forEach((s) => {
    lines.push(`- **${s.name}:** ${s.totalWorkingDays} working days (${s.calendarWeeks}) — ${s.assumptions}`)
  })
  lines.push(``)

  // Section 11
  lines.push(`## SECTION 11 – RISK ASSESSMENT`)
  lines.push(`| Category | Likelihood | Impact | Risk Level | Description | Prevention | Contingency |`)
  lines.push(`|---|---|---|---|---|---|---|`)
  report.riskAssessment.forEach((r) => {
    lines.push(`| ${r.category} | ${r.likelihood} | ${r.impact} | ${r.riskLevel} | ${esc(r.description)} | ${esc(r.preventionStrategy)} | ${esc(r.contingencyPlan)} |`)
  })
  lines.push(``)

  // Section 12
  lines.push(`## SECTION 12 – RECOMMENDATIONS BY BRIEFREADY`)
  lines.push(`| Tier | Necessity | Recommendation | Why Valuable | Expected Benefit | Complexity | Addl. Time / Cost |`)
  lines.push(`|---|---|---|---|---|---|---|`)
  report.recommendations.forEach((rec) => {
    lines.push(`| ${rec.tier} | ${rec.necessity} | ${esc(rec.recommendation)} | ${esc(rec.whyValuable)} | ${esc(rec.expectedBenefit)} | ${rec.complexity} | +${rec.additionalHours}h / +${money(rec.additionalCost)} |`)
  })
  lines.push(``)

  // Section 13
  lines.push(`## SECTION 13 – DELIVERABLES & ACCEPTANCE CRITERIA`)
  lines.push(`| Deliverable | Scope Status | Measurable Acceptance Criteria | Owner |`)
  lines.push(`|---|---|---|---|`)
  report.deliverablesAndAcceptance.items.forEach((d) => {
    lines.push(`| ${esc(d.deliverable)} | ${d.includedInScope} | ${esc(d.acceptanceCriteria)} | ${d.owner} |`)
  })
  lines.push(``)
  lines.push(`### Excluded or Pending Confirmation`)
  report.deliverablesAndAcceptance.excludedOrPending.forEach((e) => lines.push(`- ${e}`))
  lines.push(``)

  // Section 14
  lines.push(`## SECTION 14 – RESPONSIBILITIES & PROJECT GOVERNANCE`)
  lines.push(`### Client Responsibilities`)
  report.governance.clientResponsibilities.forEach((c) => lines.push(`- ${c}`))
  lines.push(``)
  lines.push(`### Development Team Responsibilities`)
  report.governance.devTeamResponsibilities.forEach((d) => lines.push(`- ${d}`))
  lines.push(``)
  lines.push(`- **Communication Process:** ${report.governance.communicationProcess}`)
  lines.push(`- **Review Frequency:** ${report.governance.reviewFrequency}`)
  lines.push(`- **Change-Request Procedure:** ${report.governance.changeRequestProcedure}`)
  lines.push(``)

  // Section 15
  lines.push(`## SECTION 15 – MAINTENANCE & POST-LAUNCH SUPPORT`)
  lines.push(`${report.maintenanceAndSupport.bugFixPeriodNote}`)
  lines.push(``)
  report.maintenanceAndSupport.maintenanceOptions.forEach((m) => lines.push(`- ${m}`))
  lines.push(``)
  lines.push(`| Category | Type | Estimated Range | Responsibility | Notes |`)
  lines.push(`|---|---|---|---|---|`)
  report.maintenanceAndSupport.expensesTable.forEach((e) => {
    lines.push(`| ${esc(e.category)} | ${e.type} | ${esc(e.estimatedRange)} | ${esc(e.responsibility)} | ${esc(e.notes)} |`)
  })
  lines.push(``)
  lines.push(`> ${report.maintenanceAndSupport.supportLimitations}`)
  lines.push(``)

  // Section 16
  lines.push(`## SECTION 16 – FINAL RECOMMENDATION & CLIENT APPROVAL`)
  lines.push(`- **Overall Feasibility Verdict:** ${report.finalApproval.feasibilityVerdict}`)
  lines.push(`- **Recommended Implementation Approach:** ${report.finalApproval.recommendedApproach}`)
  lines.push(`- **Recommended Scope:** ${report.finalApproval.recommendedScopeSummary}`)
  lines.push(`- **Estimated Budget Range:** ${report.finalApproval.estimatedBudgetRange}`)
  lines.push(`- **Maximum Planning Duration:** ${report.finalApproval.maxPlanningDuration}`)
  lines.push(``)
  lines.push(`### Critical Unresolved Questions`)
  report.finalApproval.criticalUnresolvedQuestions.forEach((q) => lines.push(`- ${q}`))
  lines.push(``)
  lines.push(`### Approval Checklist`)
  report.finalApproval.approvalChecklist.forEach((c) => lines.push(`- [ ] ${c}`))
  lines.push(``)
  lines.push(`- **Client Name:** ___________________________`)
  lines.push(`- **Client Signature:** ______________________`)
  lines.push(`- **Date:** __________________________________`)
  lines.push(`- **Development Team Representative:** _______`)
  lines.push(`- **Approval Status:** [ ] Approved   [ ] Revisions Needed`)
  lines.push(``)
  lines.push(`> ${report.finalApproval.disclaimer}`)

  return lines.join('\n')
}

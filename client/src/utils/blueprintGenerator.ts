import { formatDate } from './formatters'
import { generateFeasibilityReportData } from './feasibilityGenerator'
import type { ProjectAnalysis } from '@/types/analysis.types'
import type {
  BlueprintDataFlow,
  BlueprintFeatureSpec,
  BlueprintMetadataOptions,
  BlueprintPageSpec,
  BlueprintPendingDecision,
  BlueprintPhaseRow,
  BlueprintRequirementItem,
  BlueprintRoleRow,
  BlueprintTechSpec,
  BlueprintUiExpectation,
  BlueprintWorkflowNode,
  KickoffBlueprintDeck,
} from '@/types/presentation.types'

type ProjectArchetype = 'clinic-booking' | 'b2b-commerce' | 'analytics-saas' | 'custom-web'

function detectArchetype(analysis: ProjectAnalysis): ProjectArchetype {
  const text = `${analysis.title} ${analysis.originalRequest}`.toLowerCase()
  if (/\b(clinic|dental|doctor|patient|appointment|hospital|medical)\b/.test(text)) return 'clinic-booking'
  if (/\b(b2b|wholesale|cart|invoice|pricing tier|checkout|store|ecommerce|buyer)\b/.test(text)) return 'b2b-commerce'
  if (/\b(dashboard|analytics|telemetry|csv|shipment|ops|admin|rbac|report)\b/.test(text)) return 'analytics-saas'
  return 'custom-web'
}

function extractClientName(analysis: ProjectAnalysis, override?: string): string {
  if (override?.trim()) return override.trim()
  const quoted = analysis.originalRequest.match(/"([^"]{2,40})"/)
  if (quoted) return quoted[1]
  return 'To Be Confirmed by Client'
}

export function generateKickoffBlueprint(
  analysis: ProjectAnalysis,
  options: BlueprintMetadataOptions = {}
): KickoffBlueprintDeck {
  const archetype = detectArchetype(analysis)
  const text = analysis.originalRequest.toLowerCase()
  const clientName = extractClientName(analysis, options.clientName)
  const feasibility = generateFeasibilityReportData(analysis)
  const needsAuth = /\b(login|log in|auth|sso|rbac|role-based|account|buyer|admin)\b/i.test(text)
  const needsDb = archetype !== 'clinic-booking' || /\b(database|cms|admin|postgres|mongo)\b/i.test(text)
  const needsPayments = /\b(stripe|razorpay|payment|checkout)\b/i.test(text)
  const needsAi = /\b(ai|llm|chatbot|gpt|gemini|openai)\b/i.test(text)

  // Slide 03 – Client Requirements grouped by category with supporting quotes
  const requirementItems: BlueprintRequirementItem[] = analysis.confirmedRequirements.map((r) => {
    const group: BlueprintRequirementItem['group'] =
      r.category === 'Technology'
        ? 'Technical'
        : r.category === 'General'
          ? 'Business'
          : r.category === 'Pages'
            ? 'Design'
            : r.category === 'Responsibilities'
              ? 'Operational'
              : 'Functional'
    return {
      group,
      requirement: `${r.title}: ${r.description}`,
      sourceQuote: `"${r.quotedEvidence}"`,
      classification: 'CLIENT CONFIRMED',
    }
  })

  analysis.unclearRequirements.forEach((u) => {
    requirementItems.push({
      group: u.category === 'Deadline' ? 'Operational' : 'Functional',
      requirement: `${u.statement} — ${u.reasonForClarification}`,
      sourceQuote: `"${u.quotedPhrase}"`,
      classification: 'AI-INTERPRETED',
    })
  })

  // Slide 05 – Target Users & User Roles
  const roles: BlueprintRoleRow[] =
    archetype === 'clinic-booking'
      ? [
          {
            role: 'Patient / Website Visitor',
            purpose: 'Discover clinic services, review doctor profiles, locate the clinic, and request appointments.',
            permissions: 'Read-only public pages; submit appointment booking & WhatsApp inquiries.',
            keyActions: 'Browse services, inspect 3 doctor profiles, open Google Maps, book online, chat via WhatsApp.',
            expectedUx: 'Fast mobile-first navigation with clear booking call-to-action.',
            classification: 'CLIENT CONFIRMED',
          },
          {
            role: 'Clinic Staff / Administrator (Proposed)',
            purpose: 'Manage appointment requests, doctor schedules, and service copy.',
            permissions: 'Admin portal access (requires confirmation if CMS or external booking tool is used).',
            keyActions: 'Update doctor profiles, review bookings, edit clinic hours.',
            expectedUx: 'BriefReady Recommendation – Pending Approval: simple CMS or booking dashboard.',
            classification: 'BRIEFREADY RECOMMENDATION',
          },
        ]
      : archetype === 'b2b-commerce'
        ? [
            {
              role: 'Wholesale Buyer',
              purpose: 'Log in, view bulk pricing tiers, assemble cart orders, and download PDF invoices.',
              permissions: 'Authenticated buyer catalog, cart, order placement, and own invoice downloads.',
              keyActions: 'Sign in, compare tier pricing, add SKUs to cart, submit order, download PDF invoice.',
              expectedUx: 'Clear tiered pricing visibility and fast repeat ordering.',
              classification: 'CLIENT CONFIRMED',
            },
            {
              role: 'Wholesale Operations Admin (Proposed)',
              purpose: 'Manage buyer accounts, bulk price tiers, and spreadsheet inventory imports.',
              permissions: 'Full catalog, buyer approval, and inventory upload access.',
              keyActions: 'Import inventory spreadsheets, approve orders, update buyer tiers.',
              expectedUx: 'BriefReady Recommendation – Pending Approval: admin table with CSV validation.',
              classification: 'BRIEFREADY RECOMMENDATION',
            },
          ]
        : [
            {
              role: 'Primary End User / Viewer',
              purpose: 'Access core workspace views and perform confirmed workflow actions.',
              permissions: 'Read / interact with scoped views per confirmed roles.',
              keyActions: 'Filter records, run core workflows, export permitted outputs.',
              expectedUx: 'Responsive, clutter-free interface with clear feedback states.',
              classification: 'CLIENT CONFIRMED',
            },
            {
              role: 'Administrator (Proposed / Per Request)',
              purpose: 'Manage users, system settings, and uploaded data.',
              permissions: 'Full configuration and role assignment access.',
              keyActions: 'Assign user roles, upload datasets, monitor activity.',
              expectedUx: needsAuth ? 'Confirmed RBAC admin controls.' : 'BriefReady Recommendation – Pending Approval.',
              classification: needsAuth ? 'CLIENT CONFIRMED' : 'BRIEFREADY RECOMMENDATION',
            },
          ]

  // Slide 06 – Core Features & Functional Requirements (developer-ready specs)
  const coreFeatures: BlueprintFeatureSpec[] = analysis.confirmedRequirements.map((req, idx) => ({
    moduleName: req.category === 'Integrations' ? 'External Connectors' : req.category === 'Pages' ? 'Content & Navigation' : 'Core Workflow Module',
    featureName: req.title,
    whatItDoes: req.description,
    howItWorks: `Implement UI view and handler directly fulfilling client statement ("${req.quotedEvidence}").`,
    targetUser: roles[0].role,
    expectedResult: `Verified working flow matching "${req.quotedEvidence}".`,
    priority: idx < 2 ? 'Critical' : 'High',
    status: 'Confirmed',
    classification: 'CLIENT CONFIRMED',
    sourceEvidence: req.quotedEvidence,
  }))

  analysis.unclearRequirements.forEach((u) => {
    coreFeatures.push({
      moduleName: 'Pending Clarification Module',
      featureName: u.statement,
      whatItDoes: `Client referenced "${u.quotedPhrase}" without full technical rules.`,
      howItWorks: `Implementation path paused pending decision: ${u.reasonForClarification}`,
      targetUser: roles[0].role,
      expectedResult: 'To Be Confirmed by Client before coding begins.',
      priority: 'High',
      status: 'Pending',
      classification: 'PENDING CLIENT CONFIRMATION',
      sourceEvidence: u.quotedPhrase,
    })
  })

  coreFeatures.push({
    moduleName: 'Reliability & Quality Baseline',
    featureName: 'Form Validation, Error States & Responsive Polish (BriefReady Recommendation – Pending Approval)',
    whatItDoes: 'Validates all user inputs, handles empty/error states, and ensures mobile viewport compatibility.',
    howItWorks: 'Client-side schema validation + server verification + mobile breakpoint testing.',
    targetUser: 'All Users',
    expectedResult: 'Zero broken submissions or mobile layout overflows.',
    priority: 'Medium',
    status: 'Proposed',
    classification: 'BRIEFREADY RECOMMENDATION',
  })

  // Slide 07 – User Journey & System Workflow
  const primaryFlow: BlueprintWorkflowNode[] =
    archetype === 'clinic-booking'
      ? [
          { step: 1, title: 'Entry', actor: 'Patient', action: 'Opens website on mobile or desktop', systemResponse: 'Loads Home / Services view over HTTPS', outcome: 'Immediate service & clinic clarity' },
          { step: 2, title: 'Evaluation', actor: 'Patient', action: 'Reviews services & 3 doctor profiles', systemResponse: 'Displays service descriptions & doctor credentials', outcome: 'Patient selects preferred care' },
          { step: 3, title: 'Action', actor: 'Patient', action: 'Clicks Book Appointment or WhatsApp chat', systemResponse: 'Opens booking flow (provider TBC) or WhatsApp deep link', outcome: 'Appointment request or inquiry initiated' },
          { step: 4, title: 'Location / Confirmation', actor: 'Patient / Clinic', action: 'Views Contact page Google Map', systemResponse: 'Renders clinic pin & confirmation message', outcome: 'Patient confirmed & able to visit clinic' },
        ]
      : [
          { step: 1, title: 'Access', actor: roles[0].role, action: 'Navigates to portal & authenticates', systemResponse: 'Validates session & role permissions', outcome: 'Authorized workspace loaded' },
          { step: 2, title: 'Interaction', actor: roles[0].role, action: 'Browses catalog/data & applies filters', systemResponse: 'Queries validated records & pricing/metrics', outcome: 'Accurate data displayed' },
          { step: 3, title: 'Execution', actor: roles[0].role, action: 'Submits cart order or data action', systemResponse: 'Validates payload & persists transaction', outcome: 'Confirmed state saved' },
          { step: 4, title: 'Output', actor: 'System', action: 'Generates PDF invoice / export / confirmation', systemResponse: 'Delivers downloadable artifact & status update', outcome: 'Task completed end-to-end' },
        ]

  // Slide 08 – Pages & Application Modules
  const pages: BlueprintPageSpec[] =
    archetype === 'clinic-booking'
      ? [
          { pageName: 'Home Page (Proposed Entry)', purpose: 'Introduce BrightSmile Dental and route visitors to services & booking.', uiElements: 'Hero, value summary, quick service cards, Book Now CTA', userActions: 'Navigate to Services, Doctors, or Booking', relatedFeatures: 'Clinic Identity', accessPermissions: 'Public', classification: 'AI-INTERPRETED' },
          { pageName: 'Services Page / Section', purpose: 'Present clinic dental services clearly.', uiElements: 'Service cards, descriptions, booking links', userActions: 'Browse services and select appointment action', relatedFeatures: 'Services Showcase', accessPermissions: 'Public', classification: 'CLIENT CONFIRMED' },
          { pageName: 'Doctors Page / Section', purpose: 'Showcase the 3 clinic doctors.', uiElements: '3 Doctor cards (photo, bio, specialty — assets TBC)', userActions: 'Read doctor profiles', relatedFeatures: '3 Doctor Profiles', accessPermissions: 'Public', classification: 'CLIENT CONFIRMED' },
          { pageName: 'Appointment Booking Flow', purpose: 'Allow patients to book appointments online.', uiElements: 'Booking widget or form (mechanism TBC)', userActions: 'Pick date/time/doctor and submit request', relatedFeatures: 'Online Appointment Booking', accessPermissions: 'Public', classification: 'PENDING CLIENT CONFIRMATION' },
          { pageName: 'Contact Page', purpose: 'Provide clinic location and direct chat.', uiElements: 'Embedded Google Maps, WhatsApp chat button, address/hours', userActions: 'Get directions or launch WhatsApp chat', relatedFeatures: 'Google Maps & WhatsApp Integration', accessPermissions: 'Public', classification: 'CLIENT CONFIRMED' },
          { pageName: 'Admin / CMS Panel (BriefReady Recommendation – Pending Approval)', purpose: 'Allow staff to update services & doctor bios.', uiElements: 'Login form, content editor', userActions: 'Edit clinic content', relatedFeatures: 'Content Management', accessPermissions: 'Admin Only', classification: 'BRIEFREADY RECOMMENDATION' },
        ]
      : [
          { pageName: 'Login / Authentication', purpose: 'Authenticate authorized users securely.', uiElements: 'Email/password or SSO form, validation alerts', userActions: 'Sign in and recover access', relatedFeatures: 'Authentication', accessPermissions: 'Public (Unauthenticated)', classification: needsAuth ? 'CLIENT CONFIRMED' : 'AI-INTERPRETED' },
          { pageName: 'Main Workspace / Catalog', purpose: 'Execute primary confirmed user workflows.', uiElements: 'Search/filters, primary data table or catalog cards', userActions: 'Filter, inspect details, add items or export', relatedFeatures: 'Core Functional Scope', accessPermissions: 'Authenticated Users', classification: 'CLIENT CONFIRMED' },
          { pageName: 'Detail / Order / Export View', purpose: 'Review summary and download generated documents.', uiElements: 'Summary panel, PDF/CSV export trigger', userActions: 'Confirm submission, download artifact', relatedFeatures: 'Document Export', accessPermissions: 'Authenticated Users', classification: 'CLIENT CONFIRMED' },
          { pageName: 'Admin & Settings (BriefReady Recommendation – Pending Approval)', purpose: 'Manage roles, uploads, and system preferences.', uiElements: 'Role matrix, upload dropzone, configuration forms', userActions: 'Approve users, upload CSVs', relatedFeatures: 'Operations Admin', accessPermissions: 'Admin Only', classification: 'BRIEFREADY RECOMMENDATION' },
        ]

  // Slide 09 – Technical Requirements (1-sentence role per technology)
  const techItems: BlueprintTechSpec[] = [
    {
      category: 'Frontend',
      technology: /\breact/i.test(text) ? 'React + TypeScript + Tailwind CSS' : 'Next.js / React + TypeScript + Tailwind CSS',
      roleInOneSentence: 'Renders the responsive user interface across mobile and desktop viewports.',
      originType: /\breact/i.test(text) ? 'Client-Mandated' : 'Developer Recommendation',
      classification: /\breact/i.test(text) ? 'CLIENT CONFIRMED' : 'BRIEFREADY RECOMMENDATION',
    },
    {
      category: 'Backend',
      technology: needsDb || needsAuth ? 'Node.js + Express (TypeScript)' : 'Lightweight Serverless API / Form Handler',
      roleInOneSentence: 'Processes requests, validates payloads, and enforces business rules securely.',
      originType: 'Developer Recommendation',
      classification: 'BRIEFREADY RECOMMENDATION',
    },
    {
      category: 'Database',
      technology: /\bpostgres/i.test(text) ? 'PostgreSQL' : needsDb ? 'PostgreSQL / MongoDB (TBC)' : 'Optional (Only if Custom Booking / CMS Approved)',
      roleInOneSentence: 'Persists structured application records with automated backup snapshots.',
      originType: /\bpostgres/i.test(text) ? 'Client-Mandated' : 'Developer Recommendation',
      classification: /\bpostgres/i.test(text) ? 'CLIENT CONFIRMED' : 'PENDING CLIENT CONFIRMATION',
    },
    {
      category: 'Authentication',
      technology: needsAuth ? (/\bauth0/i.test(text) ? 'Auth0 SSO' : 'JWT / HttpOnly Cookie Auth') : 'Public Site (Admin Auth Only if CMS Approved)',
      roleInOneSentence: 'Verifies user identity and enforces role-based access boundaries.',
      originType: needsAuth ? 'Client-Mandated' : 'Developer Recommendation',
      classification: needsAuth ? 'CLIENT CONFIRMED' : 'BRIEFREADY RECOMMENDATION',
    },
    {
      category: 'API Requirements',
      technology: archetype === 'clinic-booking' ? 'Google Maps Embed + WhatsApp Link + Booking API (TBC)' : 'REST JSON APIs + Export Engine',
      roleInOneSentence: 'Connects frontend workflows to internal data and confirmed external services.',
      originType: 'Client-Mandated',
      classification: 'CLIENT CONFIRMED',
    },
    {
      category: 'AI Integrations',
      technology: needsAi ? 'Managed LLM API' : 'None Required (Excluded from Scope)',
      roleInOneSentence: needsAi ? 'Executes requested AI workflows.' : 'Not needed; deterministic architecture keeps costs and latency low.',
      originType: needsAi ? 'Client-Mandated' : 'Not Required',
      classification: needsAi ? 'CLIENT CONFIRMED' : 'AI-INTERPRETED',
    },
    {
      category: 'Hosting & Deployment',
      technology: 'Vercel / Cloudflare Pages + Managed API Host (To Be Confirmed)',
      roleInOneSentence: 'Serves the live application over HTTPS with global CDN caching and CI/CD.',
      originType: 'Developer Recommendation',
      classification: 'PENDING CLIENT CONFIRMATION',
    },
    {
      category: 'File Storage',
      technology: 'Cloudflare R2 / AWS S3 (If Uploads/Media Required)',
      roleInOneSentence: 'Stores uploaded assets, images, and generated PDF documents reliably.',
      originType: 'Developer Recommendation',
      classification: 'BRIEFREADY RECOMMENDATION',
    },
    {
      category: 'Security',
      technology: 'HTTPS/TLS, Zod Input Validation, Rate Limiting & CORS',
      roleInOneSentence: 'Protects user inputs, API endpoints, and sensitive data against common threats.',
      originType: 'Developer Recommendation',
      classification: 'BRIEFREADY RECOMMENDATION',
    },
    {
      category: 'External Services',
      technology: archetype === 'clinic-booking' ? 'Google Maps, WhatsApp, Booking Tool (TBC)' : 'Payment / Email Providers (TBC)',
      roleInOneSentence: 'Provides third-party capabilities explicitly referenced or awaiting selection.',
      originType: 'Client-Mandated',
      classification: 'PENDING CLIENT CONFIRMATION',
    },
  ]

  // Slide 10 – UI/UX & Design Expectations
  const designExpectations: BlueprintUiExpectation[] = [
    {
      dimension: 'Brand Identity',
      direction: /\bbrand guidelines|logo/i.test(text) ? 'Client confirmed brand guidelines are ready.' : 'To Be Confirmed by Client (logo files and brand palette not yet provided).',
      classification: /\bbrand guidelines/i.test(text) ? 'CLIENT CONFIRMED' : 'PENDING CLIENT CONFIRMATION',
    },
    {
      dimension: 'Primary Colors & Typography',
      direction: 'Proposed Direction (Pending Approval): Clean light surface, high-contrast slate typography, and single primary brand accent matching client logo.',
      classification: 'BRIEFREADY RECOMMENDATION',
    },
    {
      dimension: 'Responsive & Mobile Experience',
      direction: /\bmobile|responsive/i.test(text) ? 'Explicitly requested mobile-fast responsive design across phones, tablets, and desktops.' : 'BriefReady Recommendation – Pending Approval: Mobile-first responsive breakpoints (375px+).',
      classification: /\bmobile|responsive/i.test(text) ? 'CLIENT CONFIRMED' : 'BRIEFREADY RECOMMENDATION',
    },
    {
      dimension: 'Accessibility & Navigation',
      direction: 'BriefReady Recommendation – Pending Approval: WCAG AA contrast, keyboard focus states, and single-row sticky navigation.',
      classification: 'BRIEFREADY RECOMMENDATION',
    },
    {
      dimension: 'Interaction Patterns',
      direction: 'Clear CTA hierarchy, inline form validation, loading spinners, and accessible error/empty states.',
      classification: 'BRIEFREADY RECOMMENDATION',
    },
  ]

  // Slide 11 – Data & Integration Requirements
  const dataFlow: BlueprintDataFlow = {
    collectedFromUsers:
      archetype === 'clinic-booking'
        ? ['Appointment inquiry fields (name, contact, preferred doctor/time — exact fields TBC)', 'WhatsApp chat initiation (handled directly in WhatsApp)']
        : ['Authentication credentials (email/SSO)', 'User workflow inputs, filter selections, or uploaded CSV/order items'],
    generatedBySystem:
      archetype === 'clinic-booking'
        ? ['Booking confirmation / inquiry notifications (if custom booking chosen)', 'SEO metadata & structured service pages']
        : ['Calculated pricing tiers / filtered analytics views', 'Downloadable PDF invoices or CSV/Excel summary exports'],
    storedInDatabase: needsDb
      ? ['User accounts & roles', 'Core domain records (orders, bookings, or telemetry)', 'System configuration & audit timestamps']
      : ['No custom database required if embedded third-party booking is selected (To Be Confirmed by Client).'],
    fileUploads:
      archetype === 'clinic-booking'
        ? 'Admin-supplied clinic & 3 doctor photos (no patient file uploads requested in v1).'
        : 'CSV / spreadsheet uploads if confirmed for inventory or reporting workflows.',
    externalApis:
      archetype === 'clinic-booking'
        ? [
            { name: 'Google Maps Embed / API', purpose: 'Display clinic location on Contact page', classification: 'CLIENT CONFIRMED' },
            { name: 'WhatsApp Click-to-Chat', purpose: 'Direct patient messaging button', classification: 'CLIENT CONFIRMED' },
            { name: 'Appointment Booking Provider', purpose: 'Third-party embed vs. custom calendar (TBC)', classification: 'PENDING CLIENT CONFIRMATION' },
          ]
        : [
            { name: 'Payment Gateway (Stripe / Razorpay)', purpose: 'Deferred / Phase 2 unless confirmed for v1', classification: 'PENDING CLIENT CONFIRMATION' },
            { name: 'Identity / Email Notification Service', purpose: 'Transactional emails & login verification', classification: 'BRIEFREADY RECOMMENDATION' },
          ],
    notifications: 'Booking/order email confirmation (BriefReady Recommendation – Pending Approval).',
    payments: needsPayments ? 'Client mentioned Stripe/Razorpay for later phase; v1 settlement flow To Be Confirmed by Client.' : 'No payment gateway requested in v1 scope.',
    privacyAndAccess: 'HTTPS encryption in transit; minimize PII collection; privacy/compliance notice To Be Confirmed by Client.',
  }

  // Slide 13 – 7-Phase Development Priorities & Timeline (MVP first)
  const phases: BlueprintPhaseRow[] = [
    { phaseNumber: 1, phaseName: 'Requirement Finalization', mainTasks: 'Resolve pending questions, confirm sitemap, and lock v1 MVP.', deliverables: 'Approved Kickoff Blueprint & Scope Freeze', dependencies: 'Client availability & answers', estimatedDuration: feasibility.timelineEstimation.phases[0].realisticDays + ' working days (Est.)', deadlineStatus: 'Estimated (Unconfirmed)' },
    { phaseNumber: 2, phaseName: 'UI/UX Design', mainTasks: 'Wireframes, visual mockups, mobile layouts, and client review.', deliverables: 'Approved Design Prototypes', dependencies: 'Phase 1 + client logo/brand assets', estimatedDuration: feasibility.timelineEstimation.phases[1].realisticDays + ' working days (Est.)', deadlineStatus: 'Estimated (Unconfirmed)' },
    { phaseNumber: 3, phaseName: 'Architecture & Database', mainTasks: 'Repo setup, API contracts, data schema (if needed), hosting setup.', deliverables: 'Technical Spec & Staging Environment', dependencies: 'Confirmed booking/CMS & hosting choices', estimatedDuration: feasibility.timelineEstimation.phases[2].realisticDays + ' working days (Est.)', deadlineStatus: 'Estimated (Unconfirmed)' },
    { phaseNumber: 4, phaseName: 'Core Development (MVP First)', mainTasks: 'Build confirmed pages, core workflows, and responsive UI.', deliverables: 'Working Core MVP on Staging', dependencies: 'Design sign-off + final copy/media', estimatedDuration: feasibility.timelineEstimation.phases[3].realisticDays + ' working days (Est.)', deadlineStatus: 'Estimated (Unconfirmed)' },
    { phaseNumber: 5, phaseName: 'Integration', mainTasks: 'Connect confirmed external APIs (Maps, WhatsApp, Booking/Exports).', deliverables: 'End-to-End Integrated Flows', dependencies: 'Client API keys & third-party accounts', estimatedDuration: feasibility.timelineEstimation.phases[5].realisticDays + ' working days (Est.)', deadlineStatus: 'Estimated (Unconfirmed)' },
    { phaseNumber: 6, phaseName: 'Testing', mainTasks: 'Functional QA, mobile responsiveness, cross-browser & security checks.', deliverables: 'QA Checklist & Stabilized Build', dependencies: 'Feature freeze across Phases 4 & 5', estimatedDuration: feasibility.timelineEstimation.phases[6].realisticDays + ' working days (Est.)', deadlineStatus: 'Estimated (Unconfirmed)' },
    { phaseNumber: 7, phaseName: 'Deployment & Handover', mainTasks: 'DNS/SSL launch, monitoring setup, documentation, and walkthrough.', deliverables: 'Live Production App & Handover Pack', dependencies: 'Client UAT approval & domain access', estimatedDuration: (feasibility.timelineEstimation.phases[7].realisticDays + feasibility.timelineEstimation.phases[8].realisticDays) + ' working days (Est.)', deadlineStatus: 'Estimated (Unconfirmed)' },
  ]

  // Slide 14 – Risks & Pending Client Decisions
  const pendingDecisions: BlueprintPendingDecision[] = analysis.clientQuestions.map((q) => ({
    whatNeedsConfirmation: q.question,
    whyItMatters: q.rationale,
    ownerToConfirm: clientName === 'To Be Confirmed by Client' ? 'Client Representative' : clientName,
    blocksDevelopment: q.priority === 'High' ? 'Yes — Blocker' : 'Partial',
  }))

  const risks = feasibility.riskAssessment.slice(0, 4).map((r) => ({
    risk: r.category,
    impact: r.description,
    mitigation: r.preventionStrategy,
  }))

  return {
    projectId: analysis._id,
    slide01Cover: {
      brandName: 'BriefReady',
      presentationTitle: 'Project Kickoff & Development Blueprint',
      projectName: analysis.title,
      clientName,
      preparedBy: options.preparedBy?.trim() || 'BriefReady',
      version: options.version?.trim() || 'v1.0 (Pre-Kickoff Baseline)',
      presentationDate: formatDate(new Date().toISOString()),
      confidentialityStatus: options.confidentiality?.trim() || 'CONFIDENTIAL — Client & Engineering Team Use Only',
    },
    slide02Overview: {
      whatToBuild: analysis.projectBrief.projectOverview,
      whyNeeded: analysis.projectBrief.projectObjectives,
      problemSolved: `Converts an informal ${analysis.sourceChannel || 'Direct'} request into an unambiguous build specification before coding begins.`,
      proposedSolution: feasibility.proposedSolution.overview,
      expectedFinalProduct:
        archetype === 'clinic-booking'
          ? 'A mobile-responsive clinic website showcasing services, 3 doctor profiles, Google Maps, WhatsApp chat, and confirmed online booking.'
          : 'A production-ready web application implementing confirmed workflows with clean validation, security, and documentation.',
      primaryObjective: analysis.projectBrief.projectObjectives,
    },
    slide03Requirements: {
      items: requirementItems,
      unresolvedInterpretations: analysis.unclearRequirements.map(
        (u) => `"${u.quotedPhrase}" — ${u.reasonForClarification}`
      ),
    },
    slide04Objectives: {
      businessObjectives: [analysis.projectBrief.projectObjectives],
      userBenefits: [
        'Fast, intuitive access on mobile and desktop devices.',
        'Clear navigation to primary tasks without unnecessary steps.',
      ],
      businessOutcomes: [
        'Reduced manual inquiries and faster customer/user self-service.',
        'Zero mid-project rework by locking v1 scope prior to engineering.',
      ],
      successCriteria: [
        { criterion: 'All CLIENT CONFIRMED workflows pass staging UAT without defects.', classification: 'BRIEFREADY RECOMMENDATION' },
        { criterion: analysis.projectBrief.acceptanceCriteria, classification: analysis.missingInformation.some((m) => m.category === 'Acceptance Criteria') ? 'PENDING CLIENT CONFIRMATION' : 'CLIENT CONFIRMED' },
      ],
    },
    slide05UsersAndRoles: { roles },
    slide06CoreFeatures: { features: coreFeatures },
    slide07Workflow: {
      primaryFlow,
      alternativeWorkflows: [
        'Error / Fallback Path: Invalid inputs show inline field errors; external widget outages route to fallback inquiry notice.',
        archetype === 'clinic-booking'
          ? 'Direct Messaging Path: Patient skips booking calendar and initiates direct clinic conversation via WhatsApp button.'
          : 'Admin Review Path: Authorized admin updates records or exports summary reports.',
      ],
    },
    slide08PagesAndModules: { pages },
    slide09TechnicalRequirements: {
      items: techItems,
      architectureLayers: [
        { layer: '1. Client Browser', detail: 'Responsive UI (Mobile & Desktop)' },
        { layer: '2. Frontend App', detail: 'Pages, Validation & Routing' },
        { layer: '3. API / Connectors', detail: 'Business Logic & 3rd-Party APIs' },
        { layer: '4. Data & Hosting', detail: 'Database (if needed), Storage & HTTPS CDN' },
      ],
    },
    slide10DesignExpectations: {
      expectations: designExpectations,
      clientReferences: /\breference|figma|wireframe/i.test(text)
        ? 'Client referenced existing Figma/design assets (verify latest link).'
        : 'To Be Confirmed by Client (no visual reference websites provided yet).',
    },
    slide11DataAndIntegrations: dataFlow,
    slide12ScopeAndDeliverables: {
      inScope: analysis.deliverablesChecklist.filter((d) => d.confirmed).map((d) => `${d.title} [CLIENT CONFIRMED]`),
      outOfScope: [
        'Native iOS / Android mobile apps (excluded unless contracted separately).',
        'Unrequested AI pipelines or Phase 2 integrations.',
      ],
      pendingApproval: [
        ...analysis.deliverablesChecklist.filter((d) => !d.confirmed).map((d) => `${d.title} [PENDING CLIENT CONFIRMATION]`),
        'BriefReady Recommended enhancements pending client sign-off.',
      ],
      handoverItems: [
        'Working production application deployed over HTTPS',
        'Source code repository (if agreed in contract)',
        'Frontend & backend modules + database configuration (where applicable)',
        'API & technical setup documentation + QA testing summary',
        'User / operator guide & handover walkthrough',
      ],
    },
    slide13PrioritiesAndTimeline: {
      mvpPriorityNote: 'MVP Priority: Build and verify all CLIENT CONFIRMED core capabilities first; treat recommended enhancements as modular Phase 2 or approved add-ons.',
      timelineNote: `Realistic Estimate: ${feasibility.timelineEstimation.scenarios[1].calendarWeeks} (Max Planning: ${feasibility.timelineEstimation.scenarios[2].calendarWeeks}). Note: Client-requested urgency ("ASAP" / fixed dates) is NOT an approved deadline until Phase 1 clarifications close.`,
      phases,
    },
    slide14RisksAndDecisions: {
      risks,
      pendingDecisions,
    },
    slide15SummaryAndApproval: {
      projectName: analysis.title,
      agreedObjectives: analysis.projectBrief.projectObjectives,
      confirmedCoreFeatures: analysis.confirmedRequirements.map((r) => r.title),
      scopeSummary: `${analysis.confirmedRequirements.length} confirmed requirement(s) in v1 scope; ${analysis.missingInformation.length} missing area(s) pending confirmation.`,
      keyTechnologies: techItems.slice(0, 4).map((t) => t.technology).join(' • '),
      mainDeliverables: analysis.deliverablesChecklist.map((d) => `${d.title} (${d.confirmed ? 'Confirmed' : 'To Be Confirmed'})`),
      timelineStatus: `Estimated ${feasibility.timelineEstimation.scenarios[1].calendarWeeks} realistic (${feasibility.timelineEstimation.scenarios[2].calendarWeeks} max planning) — pending kickoff answers.`,
      pendingDecisionsCount: pendingDecisions.length,
      approvalFields: {
        clientName,
        clientRepresentative: options.clientRepresentative?.trim() || 'To Be Confirmed by Client',
        clientContactEmail: options.clientEmail?.trim() || 'To Be Confirmed by Client',
        clientContactNumber: options.clientPhone?.trim() || 'To Be Confirmed by Client',
        developmentTeamLead: options.devTeamLead?.trim() || 'To Be Confirmed',
        projectManager: options.projectManager?.trim() || 'To Be Confirmed',
        approvalStatus: 'Pending Client Review & Sign-Off',
        approvalDate: 'Pending',
      },
      nextSteps: [
        '1. Client reviews Slides 03, 06, 12, and 14 and confirms all pending decisions.',
        '2. Client provides brand logo, copy, media assets, and third-party account access.',
        '3. Authorized representatives sign below to lock the baseline scope and initiate Phase 1.',
      ],
      baselineGovernanceNote:
        'GOVERNANCE NOTICE: This presentation becomes the agreed project development baseline ONLY after both the Client and authorized Development Team representatives formally approve the scope and resolve all "Pending Client Confirmation" items.',
    },
  }
}

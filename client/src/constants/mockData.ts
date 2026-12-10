import type { ProjectAnalysis } from '@/types/analysis.types'
import type { User } from '@/types/auth.types'

export const DEMO_USER: User = {
  _id: 'usr_demo_01',
  name: 'Elena Vance',
  email: 'elena@briefready.io',
  company: 'Vance Digital Studio',
  role: 'Principal Product Architect',
  createdAt: '2026-01-15T09:00:00.000Z',
  preferences: {
    emailNotifications: true,
    weeklyDigest: true,
    defaultScoreThreshold: 75,
    autoHighlightPhrases: true,
  },
}

export const INITIAL_MOCK_ANALYSES: ProjectAnalysis[] = [
  {
    _id: 'anl_brightsmile_01',
    title: 'BrightSmile Dental Clinic Website',
    sourceChannel: 'WhatsApp',
    originalRequest:
      'Hi! We need a modern, clean, user-friendly website for our dental clinic "BrightSmile Dental". We want patients to view our services, meet our 3 doctors, and book appointments online. Needs to be fast on mobile and look professional. Also need a contact page with Google Maps and WhatsApp chat button. Let\'s launch ASAP, ideally within 2 weeks. Let me know cost!',
    completenessScore: 54,
    status: 'Needs Clarification',
    createdAt: '2026-12-08T14:20:00.000Z',
    updatedAt: '2026-12-08T14:20:00.000Z',
    confirmedRequirements: [
      {
        id: 'cr-1',
        title: 'Brand & Business Identity',
        description: 'Website is for dental clinic named "BrightSmile Dental".',
        quotedEvidence: 'website for our dental clinic "BrightSmile Dental"',
        category: 'General',
      },
      {
        id: 'cr-2',
        title: 'Services Showcase & Doctor Profiles',
        description: 'Display clinic services and profiles for 3 doctors.',
        quotedEvidence: 'view our services, meet our 3 doctors',
        category: 'Pages',
      },
      {
        id: 'cr-3',
        title: 'Online Appointment Booking',
        description: 'Patients must be able to book appointments online.',
        quotedEvidence: 'book appointments online',
        category: 'Features',
      },
      {
        id: 'cr-4',
        title: 'Contact Page with Maps & WhatsApp',
        description: 'Dedicated contact page embedding Google Maps and a WhatsApp chat button.',
        quotedEvidence: 'contact page with Google Maps and WhatsApp chat button',
        category: 'Integrations',
      },
      {
        id: 'cr-5',
        title: 'Mobile Responsiveness',
        description: 'Website must perform well on mobile viewports.',
        quotedEvidence: 'fast on mobile',
        category: 'Technology',
      },
    ],
    unclearRequirements: [
      {
        id: 'ur-1',
        statement: 'Online appointment booking workflow is unspecified',
        quotedPhrase: 'book appointments online',
        reasonForClarification:
          'Does not specify whether booking uses an existing tool (Calendly, Practo, Dentrix) or requires a custom calendar, SMS/email reminders, and doctor-specific slot management.',
        category: 'Features',
      },
      {
        id: 'ur-2',
        statement: 'Timeline expectation is contradictory and compressed',
        quotedPhrase: 'launch ASAP, ideally within 2 weeks',
        reasonForClarification:
          '"ASAP" and "2 weeks" leave no buffer for content delivery, revisions, or booking integration testing.',
        category: 'Deadline',
      },
    ],
    missingInformation: [
      {
        id: 'mi-1',
        category: 'Budget',
        item: 'Approved budget range or billing model',
        impact: 'Client asked "Let me know cost!" without sharing budget constraints.',
      },
      {
        id: 'mi-2',
        category: 'Content',
        item: 'Doctor bios, photos, clinic copy, and brand assets',
        impact: 'Cannot finalize page layouts or meet a 2-week target without confirmed copy and media.',
      },
      {
        id: 'mi-3',
        category: 'Pages',
        item: 'Full sitemap beyond Services, Doctors, and Contact',
        impact: 'Home, About, Insurance/Pricing, and Privacy/HIPAA notice pages are unconfirmed.',
      },
      {
        id: 'mi-4',
        category: 'Technology',
        item: 'Domain, hosting provider, and CMS preference',
        impact: 'Unclear if clinic staff need an admin panel to edit services or doctor schedules.',
      },
      {
        id: 'mi-5',
        category: 'Responsibilities',
        item: 'Content authoring, Google Maps API billing, and post-launch maintenance',
        impact: 'Prevents scope creep during and after handoff.',
      },
      {
        id: 'mi-6',
        category: 'Acceptance Criteria',
        item: 'Sign-off criteria and browser/device testing targets',
        impact: 'No measurable benchmark for "fast" or "professional".',
      },
    ],
    vagueLanguage: [
      {
        id: 'vl-1',
        word: 'Modern',
        contextQuote: 'modern, clean, user-friendly website',
        whyClarificationNeeded: 'Visual taste varies widely across healthcare brands (clinical vs. warm boutique).',
        suggestedFollowUp: 'Can you share 2–3 clinic websites whose visual style you like?',
      },
      {
        id: 'vl-2',
        word: 'User-friendly',
        contextQuote: 'clean, user-friendly website',
        whyClarificationNeeded: 'Does not define accessibility standards (WCAG) or patient booking flow steps.',
        suggestedFollowUp: 'Should patients book without creating an account?',
      },
      {
        id: 'vl-3',
        word: 'Fast',
        contextQuote: 'Needs to be fast on mobile',
        whyClarificationNeeded: 'Subjective unless tied to Core Web Vitals or Lighthouse performance targets.',
        suggestedFollowUp: 'Is a Lighthouse mobile performance score of 90+ acceptable as the benchmark?',
      },
      {
        id: 'vl-4',
        word: 'Professional',
        contextQuote: 'look professional',
        whyClarificationNeeded: 'Requires brand colors, logo guidelines, and photography quality confirmation.',
        suggestedFollowUp: 'Do you have existing brand guidelines, logo files, and high-res clinic photos?',
      },
      {
        id: 'vl-5',
        word: 'ASAP',
        contextQuote: "Let's launch ASAP, ideally within 2 weeks",
        whyClarificationNeeded: 'Creates urgency without defining milestone dates for feedback and content handoff.',
        suggestedFollowUp: 'Is there a fixed clinic opening or campaign date driving the 2-week target?',
      },
    ],
    deliverablesChecklist: [
      { id: 'del-1', title: 'Responsive Services showcase section/page', completed: true, confirmed: true },
      { id: 'del-2', title: 'Profiles section for 3 doctors', completed: true, confirmed: true },
      { id: 'del-3', title: 'Contact page with embedded Google Maps', completed: false, confirmed: true },
      { id: 'del-4', title: 'WhatsApp click-to-chat integration button', completed: false, confirmed: true },
      { id: 'del-5', title: 'Online appointment booking integration (provider TBC)', completed: false, confirmed: false },
      { id: 'del-6', title: 'CMS / Admin dashboard for clinic updates', completed: false, confirmed: false },
      { id: 'del-7', title: 'Domain & production hosting setup', completed: false, confirmed: false },
    ],
    clientQuestions: [
      {
        id: 'cq-1',
        priority: 'High',
        category: 'Features',
        question: 'Do you already use an appointment software (e.g., Calendly, Practo, Dentrix), or do you need a custom booking system?',
        rationale: 'Determines whether booking takes 4 hours to embed or 2+ weeks to engineer.',
      },
      {
        id: 'cq-2',
        priority: 'High',
        category: 'Content',
        question: 'Are the logo, brand colors, service descriptions, and photos/bios for all 3 doctors ready today?',
        rationale: 'A 2-week timeline is only realistic if final content is delivered before kickoff.',
      },
      {
        id: 'cq-3',
        priority: 'High',
        category: 'Budget',
        question: 'What is your target budget range for design, development, and ongoing maintenance?',
        rationale: 'Aligns scope and booking complexity with financial expectations.',
      },
      {
        id: 'cq-4',
        priority: 'Medium',
        category: 'Pages',
        question: 'Besides Services, Doctors, and Contact, which additional pages are required (e.g., Home, About, Insurance, FAQ)?',
        rationale: 'Locks page count before UI design begins.',
      },
      {
        id: 'cq-5',
        priority: 'Medium',
        category: 'Technology',
        question: 'Do you already own a domain name and hosting account, and will your staff need to edit page content?',
        rationale: 'Clarifies CMS requirements and deployment responsibilities.',
      },
    ],
    projectBrief: {
      projectOverview:
        'Design and develop a responsive web presence for BrightSmile Dental featuring clinic services, profiles for 3 doctors, online appointment booking, and a contact page with Google Maps and WhatsApp chat.',
      projectObjectives:
        'Enable prospective and returning patients to discover BrightSmile Dental services, review doctor credentials, locate the clinic, and initiate appointments online across mobile and desktop devices.',
      confirmedScope:
        '• Clinic branding for "BrightSmile Dental"\n• Services presentation\n• Profiles for 3 doctors\n• Online appointment booking entry point\n• Contact page with Google Maps and WhatsApp chat button\n• Mobile-responsive layout',
      requiredPages:
        'Confirmed: Services, Doctors (or integrated team section), Contact.\nTo Be Confirmed: Home, About Clinic, Insurance/Pricing, Privacy Policy.',
      features:
        'Confirmed: Online appointment booking, Google Maps embed, WhatsApp chat trigger.\nTo Be Confirmed: Booking backend/calendar sync, automated SMS/email reminders, CMS content editing.',
      technicalRequirements:
        'Confirmed: Mobile-first responsive performance.\nTo Be Confirmed: Tech stack, CMS requirement, hosting environment, Google Maps API key ownership, patient data privacy compliance.',
      timeline:
        'Client requested launch ASAP (target: 2 weeks). Final milestone schedule is To Be Confirmed pending booking scope and content readiness.',
      clientResponsibilities:
        'To Be Confirmed: Provision of logo/brand assets, clinic copy, 3 doctor bios and photos, WhatsApp Business number, and Google Maps/hosting credentials.',
      developerResponsibilities:
        'UI/UX design, responsive frontend build, confirmed integrations (Google Maps, WhatsApp button), and deployment (To Be Confirmed once hosting is selected).',
      deliverables:
        '• Responsive Services & 3-Doctor showcase\n• Contact page with Google Maps & WhatsApp button\n• Online appointment booking module (Implementation approach: To Be Confirmed)',
      acceptanceCriteria:
        'To Be Confirmed: Core Web Vitals mobile targets, cross-browser support matrix, and booking flow verification criteria.',
      pendingClarifications:
        '1. Appointment booking system vs. third-party embed\n2. Content & photography readiness\n3. Approved budget range\n4. Complete page list & CMS expectations',
    },
    highlightedPhrases: [
      { phrase: 'modern', type: 'vague', note: 'Subjective aesthetic term; request reference sites.' },
      { phrase: 'user-friendly', type: 'vague', note: 'Lacks measurable UX or accessibility definition.' },
      { phrase: 'BrightSmile Dental', type: 'confirmed', note: 'Explicit clinic name.' },
      { phrase: 'view our services, meet our 3 doctors', type: 'confirmed', note: 'Confirmed content & team count.' },
      { phrase: 'book appointments online', type: 'unclear', note: 'Booking mechanism & calendar sync unspecified.' },
      { phrase: 'fast on mobile', type: 'vague', note: 'No concrete performance threshold provided.' },
      { phrase: 'contact page with Google Maps and WhatsApp chat button', type: 'confirmed', note: 'Confirmed page & 2 integrations.' },
      { phrase: 'ASAP, ideally within 2 weeks', type: 'unclear', note: 'Aggressive timeline without content readiness confirmation.' },
    ],
  },
  {
    _id: 'anl_wholesale_02',
    title: 'B2B Wholesale Ordering Portal',
    sourceChannel: 'Email',
    originalRequest:
      'We are looking to build a simple B2B ordering portal for our existing wholesale buyers. Customers should log in, see bulk pricing tiers, add items to a cart, and download PDF invoices. We currently manage inventory in spreadsheets and might want to sync with Stripe or Razorpay later. Design should be attractive and intuitive. Can we start next Monday?',
    completenessScore: 68,
    status: 'Needs Clarification',
    createdAt: '2026-12-03T10:15:00.000Z',
    updatedAt: '2026-12-05T16:40:00.000Z',
    confirmedRequirements: [
      {
        id: 'cr-w1',
        title: 'Authenticated Buyer Access',
        description: 'Existing wholesale buyers must be able to log in to access the portal.',
        quotedEvidence: 'Customers should log in',
        category: 'Features',
      },
      {
        id: 'cr-w2',
        title: 'Tiered Bulk Pricing & Cart',
        description: 'Display bulk pricing tiers and support cart-based ordering.',
        quotedEvidence: 'see bulk pricing tiers, add items to a cart',
        category: 'Features',
      },
      {
        id: 'cr-w3',
        title: 'PDF Invoice Generation',
        description: 'Buyers can download PDF invoices for orders.',
        quotedEvidence: 'download PDF invoices',
        category: 'Features',
      },
    ],
    unclearRequirements: [
      {
        id: 'ur-w1',
        statement: 'Spreadsheet inventory synchronization approach is undefined',
        quotedPhrase: 'currently manage inventory in spreadsheets',
        reasonForClarification: 'Unclear if CSV import/export is sufficient or live Google Sheets / ERP sync is expected.',
        category: 'Integrations',
      },
      {
        id: 'ur-w2',
        statement: 'Payment gateway inclusion is deferred/ambiguous',
        quotedPhrase: 'might want to sync with Stripe or Razorpay later',
        reasonForClarification: 'Unclear how orders are settled at launch (Net-30, manual bank transfer, or immediate checkout).',
        category: 'Integrations',
      },
    ],
    missingInformation: [
      {
        id: 'mi-w1',
        category: 'Budget',
        item: 'Project budget and payment milestone structure',
        impact: 'Cannot size engineering architecture without budget parameters.',
      },
      {
        id: 'mi-w2',
        category: 'Deadline',
        item: 'Target launch date (only start date "next Monday" was mentioned)',
        impact: 'Start date without target delivery date creates open-ended expectations.',
      },
      {
        id: 'mi-w3',
        category: 'Features',
        item: 'Admin capabilities for managing buyers, SKU catalog, and tax/shipping rules',
        impact: 'B2B portals require an internal admin workflow alongside the buyer portal.',
      },
    ],
    vagueLanguage: [
      {
        id: 'vl-w1',
        word: 'Simple',
        contextQuote: 'build a simple B2B ordering portal',
        whyClarificationNeeded: 'Tiered pricing, auth, invoicing, and inventory sync involve nontrivial backend logic.',
        suggestedFollowUp: 'Which features are mandatory for v1 vs. Phase 2?',
      },
      {
        id: 'vl-w2',
        word: 'Attractive and intuitive',
        contextQuote: 'Design should be attractive and intuitive',
        whyClarificationNeeded: 'Subjective visual standard without brand kit or UX benchmarks.',
        suggestedFollowUp: 'Do you have a brand style guide or B2B portal examples you admire?',
      },
    ],
    deliverablesChecklist: [
      { id: 'del-w1', title: 'Buyer login & session authentication', completed: true, confirmed: true },
      { id: 'del-w2', title: 'Bulk pricing tier catalog & shopping cart', completed: true, confirmed: true },
      { id: 'del-w3', title: 'Downloadable PDF invoice generator', completed: true, confirmed: true },
      { id: 'del-w4', title: 'CSV / Spreadsheet inventory import workflow', completed: false, confirmed: false },
      { id: 'del-w5', title: 'Stripe / Razorpay online payment integration', completed: false, confirmed: false },
    ],
    clientQuestions: [
      {
        id: 'cq-w1',
        priority: 'High',
        category: 'Features',
        question: 'For v1 without Stripe/Razorpay, how will buyers complete orders (purchase order submission, Net-30 terms, or manual invoice)?',
        rationale: 'Defines checkout completion state and invoice payment status.',
      },
      {
        id: 'cq-w2',
        priority: 'High',
        category: 'Integrations',
        question: 'How frequently does spreadsheet inventory change, and is manual CSV upload acceptable for v1?',
        rationale: 'Determines whether a live sync integration is needed immediately.',
      },
      {
        id: 'cq-w3',
        priority: 'Medium',
        category: 'Deadline',
        question: 'What is your target go-live date after starting next Monday?',
        rationale: 'Establishes sprint cadence and review checkpoints.',
      },
    ],
    projectBrief: {
      projectOverview:
        'Build a B2B wholesale ordering portal enabling existing buyers to authenticate, browse bulk pricing tiers, assemble cart orders, and download PDF invoices.',
      projectObjectives:
        'Transition wholesale buyers away from manual email/spreadsheet ordering into a self-service portal.',
      confirmedScope:
        '• Buyer authentication\n• Bulk pricing tier display\n• Shopping cart\n• PDF invoice download',
      requiredPages:
        'Confirmed: Login, Product Catalog, Cart/Order Summary, Invoice History.\nTo Be Confirmed: Admin Catalog & Order Management dashboard.',
      features:
        'Confirmed: Login, tiered bulk pricing, cart, PDF invoice download.\nTo Be Confirmed: Payment gateway (Stripe/Razorpay), automated inventory sync, tax/shipping calculation.',
      technicalRequirements: 'To Be Confirmed: Hosting, database stack, spreadsheet/CSV import format.',
      timeline: 'Requested kickoff: Next Monday. Target launch date: To Be Confirmed.',
      clientResponsibilities: 'Provide sample inventory spreadsheet, pricing tier rules, invoice legal fields, and buyer list.',
      developerResponsibilities: 'Portal architecture, buyer auth, tiered pricing engine, cart & PDF invoice generation.',
      deliverables: '• Buyer Login\n• Bulk Pricing Catalog & Cart\n• PDF Invoice Export\n• Inventory Sync (To Be Confirmed)',
      acceptanceCriteria: 'To Be Confirmed: Accurate tier calculation across sample SKUs and valid PDF invoice output.',
      pendingClarifications: '1. Launch payment settlement method\n2. CSV upload vs. live spreadsheet sync\n3. Target launch date and budget',
    },
    highlightedPhrases: [
      { phrase: 'simple', type: 'vague', note: 'Scope includes auth, tiered pricing, and invoicing.' },
      { phrase: 'log in, see bulk pricing tiers, add items to a cart, and download PDF invoices', type: 'confirmed', note: 'Four core confirmed buyer capabilities.' },
      { phrase: 'manage inventory in spreadsheets', type: 'unclear', note: 'Integration method not defined.' },
      { phrase: 'might want to sync with Stripe or Razorpay later', type: 'unclear', note: 'Payment timing for v1 vs. v2 is ambiguous.' },
      { phrase: 'attractive and intuitive', type: 'vague', note: 'Subjective design terms.' },
    ],
  },
  {
    _id: 'anl_saas_03',
    title: 'Logistics Shipment Telemetry Dashboard',
    sourceChannel: 'Direct',
    originalRequest:
      'We need a React + TypeScript analytics portal for our logistics team. Requirements: Auth0 SSO login, shipment volume charts by region and carrier, CSV/Excel export, role-based access (Admin, Ops Manager, Viewer), and PostgreSQL backend integration. Target launch is March 15 with a $14,000 fixed budget. Brand guidelines and Figma wireframes are ready.',
    completenessScore: 86,
    status: 'Complete',
    createdAt: '2026-11-26T09:30:00.000Z',
    updatedAt: '2026-11-27T11:10:00.000Z',
    confirmedRequirements: [
      {
        id: 'cr-s1',
        title: 'Frontend Stack & Auth0 SSO',
        description: 'React + TypeScript application with Auth0 Single Sign-On.',
        quotedEvidence: 'React + TypeScript analytics portal ... Auth0 SSO login',
        category: 'Technology',
      },
      {
        id: 'cr-s2',
        title: 'Regional & Carrier Shipment Charts + Exports',
        description: 'Visualizations segmented by region and carrier with CSV/Excel export.',
        quotedEvidence: 'shipment volume charts by region and carrier, CSV/Excel export',
        category: 'Features',
      },
      {
        id: 'cr-s3',
        title: 'Three-Tier Role-Based Access Control',
        description: 'RBAC supporting Admin, Ops Manager, and Viewer roles.',
        quotedEvidence: 'role-based access (Admin, Ops Manager, Viewer)',
        category: 'Features',
      },
      {
        id: 'cr-s4',
        title: 'Confirmed Budget, Deadline, and Design Assets',
        description: 'March 15 launch, $14,000 fixed budget, Figma wireframes and brand guidelines ready.',
        quotedEvidence: 'Target launch is March 15 with a $14,000 fixed budget. Brand guidelines and Figma wireframes are ready.',
        category: 'Budget',
      },
    ],
    unclearRequirements: [
      {
        id: 'ur-s1',
        statement: 'PostgreSQL schema & API ownership not explicitly assigned',
        quotedPhrase: 'PostgreSQL backend integration',
        reasonForClarification: 'Confirm whether PostgreSQL APIs already exist or must be built as part of the $14,000 scope.',
        category: 'Responsibilities',
      },
    ],
    missingInformation: [
      {
        id: 'mi-s1',
        category: 'Acceptance Criteria',
        item: 'Maximum dataset row size and export latency expectations',
        impact: 'Determines whether CSV/Excel exports run client-side or asynchronously on the server.',
      },
    ],
    vagueLanguage: [],
    deliverablesChecklist: [
      { id: 'del-s1', title: 'Auth0 SSO authentication & RBAC enforcement', completed: true, confirmed: true },
      { id: 'del-s2', title: 'Shipment volume charts by region and carrier', completed: true, confirmed: true },
      { id: 'del-s3', title: 'CSV & Excel export module', completed: true, confirmed: true },
      { id: 'del-s4', title: 'PostgreSQL API integration', completed: false, confirmed: true },
    ],
    clientQuestions: [
      {
        id: 'cq-s1',
        priority: 'Medium',
        category: 'Responsibilities',
        question: 'Are the PostgreSQL REST/GraphQL endpoints already deployed, or are backend endpoints included in our deliverables?',
        rationale: 'Confirms backend effort inside the $14,000 fixed budget.',
      },
      {
        id: 'cq-s2',
        priority: 'Low',
        category: 'Acceptance Criteria',
        question: 'What is the maximum number of shipment rows expected in a single CSV/Excel export?',
        rationale: 'Ensures export performance scales reliably.',
      },
    ],
    projectBrief: {
      projectOverview:
        'Build a React + TypeScript logistics analytics portal using existing Figma wireframes and brand guidelines, integrated with Auth0 SSO and PostgreSQL.',
      projectObjectives:
        'Give Admin, Ops Manager, and Viewer roles real-time visibility into shipment volume by region and carrier with self-service CSV/Excel reporting.',
      confirmedScope:
        '• React + TypeScript frontend\n• Auth0 SSO\n• RBAC (Admin, Ops Manager, Viewer)\n• Region & carrier shipment charts\n• CSV/Excel export\n• PostgreSQL integration',
      requiredPages: 'Per provided Figma wireframes (Login/SSO callback, Analytics Dashboard, Export/Reports, Role Admin).',
      features: 'Auth0 SSO, RBAC, regional/carrier charting, CSV & Excel exports.',
      technicalRequirements: 'React, TypeScript, Auth0 SSO, PostgreSQL backend integration.',
      timeline: 'Target Launch: March 15. Budget: $14,000 fixed.',
      clientResponsibilities: 'Provide Auth0 tenant credentials, Figma wireframes, brand guidelines, and PostgreSQL endpoint access (ownership TBC).',
      developerResponsibilities: 'Frontend implementation in React + TypeScript, Auth0 integration, RBAC UI guards, charts, and exports.',
      deliverables: '• Auth0 + RBAC module\n• Region & carrier analytics views\n• CSV/Excel exporter\n• PostgreSQL integration',
      acceptanceCriteria: 'Matches approved Figma wireframes; RBAC rules verified across all 3 roles; export row limits To Be Confirmed.',
      pendingClarifications: '1. Existing vs. greenfield PostgreSQL APIs\n2. Maximum export dataset volume',
    },
    highlightedPhrases: [
      { phrase: 'React + TypeScript analytics portal', type: 'confirmed', note: 'Explicit frontend tech stack.' },
      { phrase: 'Auth0 SSO login', type: 'confirmed', note: 'Confirmed identity provider.' },
      { phrase: 'role-based access (Admin, Ops Manager, Viewer)', type: 'confirmed', note: 'All 3 user roles specified.' },
      { phrase: 'PostgreSQL backend integration', type: 'unclear', note: 'API readiness vs. creation is unconfirmed.' },
      { phrase: 'March 15 with a $14,000 fixed budget', type: 'confirmed', note: 'Confirmed deadline and budget.' },
    ],
  },
  {
    _id: 'anl_ops_04',
    title: 'Internal Operations MVP',
    sourceChannel: 'Slack',
    originalRequest:
      'Hey, can we get an internal dashboard built quickly? The ops team needs to upload CSV reports, filter shipments by region and date, and export weekly summaries. Needs role-based access for admins and viewers. Tech stack is flexible, just make it secure and responsive.',
    completenessScore: 46,
    status: 'Incomplete',
    createdAt: '2026-11-18T17:05:00.000Z',
    updatedAt: '2026-11-18T17:05:00.000Z',
    confirmedRequirements: [
      {
        id: 'cr-o1',
        title: 'CSV Report Upload & Shipment Filtering',
        description: 'Ops team uploads CSV files and filters shipments by region and date.',
        quotedEvidence: 'upload CSV reports, filter shipments by region and date',
        category: 'Features',
      },
      {
        id: 'cr-o2',
        title: 'Weekly Summary Export',
        description: 'Export capability for weekly summary reports.',
        quotedEvidence: 'export weekly summaries',
        category: 'Features',
      },
      {
        id: 'cr-o3',
        title: 'Two-Role Access Control',
        description: 'Role-based access for Admins and Viewers.',
        quotedEvidence: 'role-based access for admins and viewers',
        category: 'Features',
      },
    ],
    unclearRequirements: [
      {
        id: 'ur-o1',
        statement: 'CSV schema and weekly summary format are unspecified',
        quotedPhrase: 'upload CSV reports ... export weekly summaries',
        reasonForClarification: 'Column structure, validation rules, and export format (PDF, CSV, XLSX) are missing.',
        category: 'Features',
      },
    ],
    missingInformation: [
      { id: 'mi-o1', category: 'Deadline', item: 'Concrete delivery date', impact: '"Quickly" cannot be scheduled.' },
      { id: 'mi-o2', category: 'Budget', item: 'Budget or internal sprint allocation', impact: 'Scope sizing blocked.' },
      { id: 'mi-o3', category: 'Technology', item: 'Authentication method & hosting environment', impact: 'Security baseline undefined.' },
      { id: 'mi-o4', category: 'Acceptance Criteria', item: 'Security and data retention requirements', impact: '"Secure" requires concrete standards.' },
    ],
    vagueLanguage: [
      {
        id: 'vl-o1',
        word: 'Quickly',
        contextQuote: 'internal dashboard built quickly',
        whyClarificationNeeded: 'No target week or milestone date provided.',
        suggestedFollowUp: 'Which date does the ops team need v1 live?',
      },
      {
        id: 'vl-o2',
        word: 'Secure',
        contextQuote: 'make it secure and responsive',
        whyClarificationNeeded: 'Does not specify SSO, 2FA, audit logging, or PII encryption needs.',
        suggestedFollowUp: 'Do you require company SSO (Google/Okta) or email/password login?',
      },
    ],
    deliverablesChecklist: [
      { id: 'del-o1', title: 'CSV report uploader & parser', completed: false, confirmed: true },
      { id: 'del-o2', title: 'Region & date shipment filters', completed: false, confirmed: true },
      { id: 'del-o3', title: 'Admin & Viewer role permissions', completed: false, confirmed: true },
      { id: 'del-o4', title: 'Weekly summary export (format TBC)', completed: false, confirmed: false },
    ],
    clientQuestions: [
      {
        id: 'cq-o1',
        priority: 'High',
        category: 'Features',
        question: 'Can you share a sample CSV file and specify which format (CSV, Excel, or PDF) weekly summaries should export in?',
        rationale: 'Required before designing the parser and export engine.',
      },
      {
        id: 'cq-o2',
        priority: 'High',
        category: 'Deadline',
        question: 'What exact target date are you aiming for when you say "quickly"?',
        rationale: 'Aligns sprint planning.',
      },
    ],
    projectBrief: {
      projectOverview: 'Internal operations dashboard for uploading CSV shipment reports, filtering by region/date, and exporting weekly summaries with Admin and Viewer roles.',
      projectObjectives: 'Streamline weekly ops reporting from uploaded shipment CSV files.',
      confirmedScope: '• CSV upload\n• Region and date filtering\n• Weekly summary export\n• Admin & Viewer RBAC',
      requiredPages: 'Confirmed: Dashboard / Shipments View, Upload & Export controls.\nTo Be Confirmed: User management page.',
      features: 'CSV upload, region/date filtering, weekly summary export, RBAC (Admin, Viewer).',
      technicalRequirements: 'Responsive web app. Stack, database, and auth method: To Be Confirmed.',
      timeline: 'Requested "quickly". Target dates: To Be Confirmed.',
      clientResponsibilities: 'Provide sample CSV files and clarify security/auth policies.',
      developerResponsibilities: 'Build dashboard UI, CSV ingestion, filtering, RBAC, and export logic.',
      deliverables: '• CSV Uploader\n• Filterable Shipment Table\n• Admin/Viewer RBAC\n• Weekly Export (format TBC)',
      acceptanceCriteria: 'To Be Confirmed.',
      pendingClarifications: '1. Sample CSV schema & export format\n2. Target launch date & budget\n3. Auth & security standards',
    },
    highlightedPhrases: [
      { phrase: 'quickly', type: 'vague', note: 'No target launch date specified.' },
      { phrase: 'upload CSV reports, filter shipments by region and date', type: 'confirmed', note: 'Core confirmed workflow.' },
      { phrase: 'export weekly summaries', type: 'unclear', note: 'Export file format and metrics unspecified.' },
      { phrase: 'role-based access for admins and viewers', type: 'confirmed', note: 'Two user roles confirmed.' },
      { phrase: 'secure', type: 'vague', note: 'Specific auth/compliance controls missing.' },
    ],
  },
]

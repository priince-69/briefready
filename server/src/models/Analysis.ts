import mongoose, { Schema, Model, Types } from "mongoose";

// Categories used by BriefReady
const requirementCategories = [
  "Pages",
  "Features",
  "Content",
  "Budget",
  "Deadline",
  "Technology",
  "Integrations",
  "Responsibilities",
  "Acceptance Criteria",
  "General",
];

const missingCategories = [
  "Pages",
  "Features",
  "Content",
  "Budget",
  "Deadline",
  "Technology",
  "Integrations",
  "Responsibilities",
  "Acceptance Criteria",
];

// Project brief interface
export interface IProjectBrief {
  projectOverview: string;
  projectObjectives: string;
  confirmedScope: string;
  requiredPages: string;
  features: string;
  technicalRequirements: string;
  timeline: string;
  clientResponsibilities: string;
  developerResponsibilities: string;
  deliverables: string;
  acceptanceCriteria: string;
  pendingClarifications: string;
}

interface IImprovement {
  version: number;
  instructions: string;
  improvedBrief: IProjectBrief;
  createdAt: Date;
}

// Main analysis interface
export interface IAnalysis {
  userId: Types.ObjectId;
  title: string;
  originalRequest: string;
  sourceChannel: "WhatsApp" | "Email" | "Slack" | "Direct";
  completenessScore: number;
  status: "Complete" | "Needs Clarification" | "Incomplete";

  confirmedRequirements: any[];
  unclearRequirements: any[];
  missingInformation: any[];
  vagueLanguage: any[];
  deliverablesChecklist: any[];
  clientQuestions: any[];
  projectBrief: IProjectBrief;
  improvements: IImprovement[];
  highlightedPhrases: any[];

  createdAt?: Date;
  updatedAt?: Date;
}

// Reusable schema options
const embeddedOptions = {
  _id: false,
  id: false,
};

// Confirmed requirement schema
const ConfirmedRequirementSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    quotedEvidence: { type: String, required: true },
    category: {
      type: String,
      enum: requirementCategories,
      required: true,
    },
  },
  embeddedOptions,
);

// Unclear requirement schema
const UnclearRequirementSchema = new Schema(
  {
    id: { type: String, required: true },
    statement: { type: String, required: true },
    quotedPhrase: { type: String, required: true },
    reasonForClarification: { type: String, required: true },
    category: {
      type: String,
      enum: requirementCategories,
      required: true,
    },
  },
  embeddedOptions,
);

// Missing information schema
const MissingInformationSchema = new Schema(
  {
    id: { type: String, required: true },
    category: {
      type: String,
      enum: missingCategories,
      required: true,
    },
    item: { type: String, required: true },
    impact: { type: String, required: true },
  },
  embeddedOptions,
);

// Vague language schema
const VagueLanguageSchema = new Schema(
  {
    id: { type: String, required: true },
    word: { type: String, required: true },
    contextQuote: { type: String, required: true },
    whyClarificationNeeded: { type: String, required: true },
    suggestedFollowUp: { type: String, required: true },
  },
  embeddedOptions,
);

// Deliverables checklist schema
const DeliverableSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
    confirmed: { type: Boolean, default: false },
  },
  embeddedOptions,
);

// Client questions schema
const ClientQuestionSchema = new Schema(
  {
    id: { type: String, required: true },
    priority: {
      type: String,
      enum: ["High", "Medium", "Low"],
      required: true,
    },
    category: {
      type: String,
      enum: requirementCategories,
      required: true,
    },
    question: { type: String, required: true },
    rationale: { type: String, required: true },
  },
  embeddedOptions,
);

// Project brief schema
const ProjectBriefSchema = new Schema(
  {
    projectOverview: { type: String, default: "" },
    projectObjectives: { type: String, default: "" },
    confirmedScope: { type: String, default: "" },
    requiredPages: { type: String, default: "" },
    features: { type: String, default: "" },
    technicalRequirements: { type: String, default: "" },
    timeline: { type: String, default: "" },
    clientResponsibilities: { type: String, default: "" },
    developerResponsibilities: { type: String, default: "" },
    deliverables: { type: String, default: "" },
    acceptanceCriteria: { type: String, default: "" },
    pendingClarifications: { type: String, default: "" },
  },
  embeddedOptions,
);

// Improved brief history schema
const ImprovementSchema = new Schema(
  {
    version: {
      type: Number,
      required: true,
    },

    instructions: {
      type: String,
      default: "",
      maxlength: 2000,
    },

    improvedBrief: {
      type: ProjectBriefSchema,
      required: true,
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  embeddedOptions,
);

// Highlighted phrases schema
const HighlightedPhraseSchema = new Schema(
  {
    phrase: { type: String, required: true },
    type: {
      type: String,
      enum: ["confirmed", "unclear", "vague"],
      required: true,
    },
    note: { type: String, required: true },
  },
  embeddedOptions,
);

// Main analysis schema
// IMPORTANT: No <IAnalysis> generic here.
// Mongoose infers the nested schema definitions automatically.
const AnalysisSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    originalRequest: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 30000,
    },

    sourceChannel: {
      type: String,
      enum: ["WhatsApp", "Email", "Slack", "Direct"],
      default: "Direct",
    },

    completenessScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    status: {
      type: String,
      enum: ["Complete", "Needs Clarification", "Incomplete"],
      default: "Incomplete",
    },

    confirmedRequirements: {
      type: [ConfirmedRequirementSchema],
      default: [],
    },

    unclearRequirements: {
      type: [UnclearRequirementSchema],
      default: [],
    },

    missingInformation: {
      type: [MissingInformationSchema],
      default: [],
    },

    vagueLanguage: {
      type: [VagueLanguageSchema],
      default: [],
    },

    deliverablesChecklist: {
      type: [DeliverableSchema],
      default: [],
    },

    clientQuestions: {
      type: [ClientQuestionSchema],
      default: [],
    },

    projectBrief: {
      type: ProjectBriefSchema,
      default: () => ({}),
    },
    improvements: {
      type: [ImprovementSchema],
      default: [],
    },

    highlightedPhrases: {
      type: [HighlightedPhraseSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

// Index for fast user-specific analysis history
AnalysisSchema.index({ userId: 1, createdAt: -1 });

// Export model with TypeScript interface
const Analysis: Model<IAnalysis> =
  mongoose.models.Analysis ||
  mongoose.model<IAnalysis>("Analysis", AnalysisSchema);

export default Analysis;

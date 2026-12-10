
import mongoose, { Schema, Model } from "mongoose";

// User preferences interface
export interface IUserPreferences {
  emailNotifications: boolean;
  weeklyDigest: boolean;
  defaultScoreThreshold: number;
  autoHighlightPhrases: boolean;
}

// User interface
export interface IUser {
  name: string;
  email: string;
  password: string;
  company?: string;
  role?: string;
  preferences: IUserPreferences;
  createdAt?: Date;
  updatedAt?: Date;
}

// User preferences schema
const UserPreferencesSchema = new Schema<IUserPreferences>(
  {
    emailNotifications: {
      type: Boolean,
      default: true,
    },

    weeklyDigest: {
      type: Boolean,
      default: false,
    },

    defaultScoreThreshold: {
      type: Number,
      default: 70,
      min: 0,
      max: 100,
    },

    autoHighlightPhrases: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

// Main user schema
const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },

    company: {
      type: String,
      trim: true,
      default: "",
    },

    role: {
      type: String,
      trim: true,
      default: "",
    },

    preferences: {
      type: UserPreferencesSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

// Export User model
const User: Model<IUser> =
  mongoose.models.User ||
  mongoose.model<IUser>("User", UserSchema);

export default User;

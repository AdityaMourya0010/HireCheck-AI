import mongoose from "mongoose";

const peerQuestionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    hint: {
      type: String,
      default: "",
    },
    timeLimit: {
      type: Number,
      default: 300, // seconds (5 min default)
    },
    marks: {
      type: Number,
      default: 10,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const perQuestionNoteSchema = new mongoose.Schema(
  {
    questionIndex: {
      type: Number,
      required: true,
    },
    questionText: {
      type: String,
      default: "",
    },
    note: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const rubricSchema = new mongoose.Schema(
  {
    communication: { type: Number, min: 0, max: 5, default: 0 },
    problemSolving: { type: Number, min: 0, max: 5, default: 0 },
    depth: { type: Number, min: 0, max: 5, default: 0 },
    confidence: { type: Number, min: 0, max: 5, default: 0 },
  },
  { _id: false }
);

const peerFeedbackSchema = new mongoose.Schema(
  {
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    rubric: {
      type: rubricSchema,
      default: () => ({}),
    },
    strengths: {
      type: String,
      default: "",
    },
    improvements: {
      type: String,
      default: "",
    },
    perQuestionNotes: {
      type: [perQuestionNoteSchema],
      default: [],
    },
    summary: {
      type: String,
      default: "",
    },
    submittedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

const peerInterviewSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      uppercase: true,
      trim: true,
    },
    hostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    hostName: {
      type: String,
      required: true,
      trim: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    candidateName: {
      type: String,
      default: "",
      trim: true,
    },
    candidateEmail: {
      type: String,
      default: "",
      trim: true,
    },
    roleType: {
      type: String,
      enum: ["Friend", "Senior", "Teacher", "Custom"],
      default: "Friend",
    },
    customRole: {
      type: String,
      default: "",
      trim: true,
    },
    questions: {
      type: [peerQuestionSchema],
      default: [],
    },
    revealedHints: {
      type: [Number],
      default: [],
    },
    activeQuestionIndex: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["waiting", "active", "ended"],
      default: "waiting",
    },
    privateNotes: {
      type: String,
      default: "",
    },
    sharedPad: {
      type: String,
      default: "",
    },
    padMode: {
      type: String,
      enum: ["notepad", "code"],
      default: "notepad",
    },
    feedback: {
      type: peerFeedbackSchema,
      default: () => ({}),
    },
    startedAt: {
      type: Date,
      default: null,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const PeerInterview = mongoose.model("PeerInterview", peerInterviewSchema);

export default PeerInterview;

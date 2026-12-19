import crypto from "crypto";
import PeerInterview from "../models/peerInterview.model.js";

const ROOM_EXPIRY_MS = 30 * 60 * 1000; // 30 minutes of inactivity

const generateRoomId = () => {
  return `HC-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
};

const normalizeQuestions = (questions = []) => {
  if (!Array.isArray(questions)) return [];
  return questions
    .filter((q) => q && typeof q.text === "string" && q.text.trim())
    .map((q, idx) => ({
      text: q.text.trim(),
      hint: typeof q.hint === "string" ? q.hint.trim() : "",
      timeLimit: Number(q.timeLimit) > 0 ? Number(q.timeLimit) : 300,
      marks: Number(q.marks) > 0 ? Number(q.marks) : 10,
      order: typeof q.order === "number" ? q.order : idx,
    }))
    .sort((a, b) => a.order - b.order)
    .map((q, idx) => ({ ...q, order: idx }));
};

export const sanitizeRoomForRole = (roomDoc, isHost) => {
  const room = roomDoc.toObject ? roomDoc.toObject() : { ...roomDoc };
  if (isHost) {
    return room;
  }

  const revealedSet = new Set(room.revealedHints || []);
  let visibleQuestions = [];

  if (room.status === "active") {
    visibleQuestions = (room.questions || [])
      .slice(0, (room.activeQuestionIndex || 0) + 1)
      .map((q, idx) => ({
        text: q.text,
        hint: revealedSet.has(idx) ? q.hint : "",
        hintRevealed: revealedSet.has(idx),
        timeLimit: q.timeLimit,
        marks: q.marks,
        order: q.order,
      }));
  } else if (room.status === "ended") {
    visibleQuestions = (room.questions || []).map((q, idx) => ({
      text: q.text,
      hint: revealedSet.has(idx) ? q.hint : "",
      hintRevealed: revealedSet.has(idx),
      timeLimit: q.timeLimit,
      marks: q.marks,
      order: q.order,
    }));
  }

  // Candidate must NEVER see privateNotes or interviewer-only perQuestionNotes
  const publicFeedback = room.feedback
    ? {
        rating: room.feedback.rating || 0,
        rubric: room.feedback.rubric || {},
        strengths: room.feedback.strengths || "",
        improvements: room.feedback.improvements || "",
        summary: room.feedback.summary || "",
        submittedAt: room.feedback.submittedAt || null,
      }
    : {};

  return {
    _id: room._id,
    roomId: room.roomId,
    hostName: room.hostName,
    candidateName: room.candidateName,
    roleType: room.roleType,
    customRole: room.customRole,
    totalQuestions: room.questions?.length || 0,
    questions: visibleQuestions,
    revealedHints: room.revealedHints || [],
    activeQuestionIndex: room.activeQuestionIndex || 0,
    status: room.status,
    sharedPad: room.sharedPad || "",
    padMode: room.padMode || "notepad",
    feedback: publicFeedback,
    startedAt: room.startedAt,
    endedAt: room.endedAt,
  };
};

const isRoomExpired = (room) => {
  if (!room || room.status === "ended") return false;
  const lastActive = room.lastActivityAt ? new Date(room.lastActivityAt).getTime() : new Date(room.updatedAt).getTime();
  return Date.now() - lastActive > ROOM_EXPIRY_MS;
};

// ==========================================
// 1. Create Peer Room (Host / Interviewer)
// ==========================================
export const createRoom = async (req, res) => {
  try {
    const {
      roleType = "Friend",
      customRole = "",
      candidateName = "",
      candidateEmail = "",
      questions = [],
    } = req.body;

    const validRoles = ["Friend", "Senior", "Teacher", "Custom"];
    const normalizedRole = validRoles.includes(roleType) ? roleType : "Friend";

    let roomId = generateRoomId();
    // Ensure uniqueness
    while (await PeerInterview.exists({ roomId })) {
      roomId = generateRoomId();
    }

    const room = await PeerInterview.create({
      roomId,
      hostId: req.user._id,
      hostName: req.user.name || "Interviewer",
      candidateName: typeof candidateName === "string" ? candidateName.trim() : "",
      candidateEmail: typeof candidateEmail === "string" ? candidateEmail.trim() : "",
      roleType: normalizedRole,
      customRole: typeof customRole === "string" ? customRole.trim() : "",
      questions: normalizeQuestions(questions),
      status: "waiting",
      lastActivityAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      data: room,
    });
  } catch (error) {
    console.error("Create Peer Room Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create peer interview room",
    });
  }
};

// ==========================================
// 2. Update Questions (Host Only, Pre-Start / Live)
// ==========================================
export const updateQuestions = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { questions = [] } = req.body;

    const room = await PeerInterview.findOne({ roomId: roomId?.trim().toUpperCase() });
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    if (String(room.hostId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Only the interviewer can edit questions" });
    }

    room.questions = normalizeQuestions(questions);
    room.lastActivityAt = new Date();
    await room.save();

    return res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    console.error("Update Questions Error:", error);
    return res.status(500).json({ success: false, message: "Failed to update questions" });
  }
};

// ==========================================
// 3. Join Room (Authenticated User or Guest Candidate)
// ==========================================
export const joinRoom = async (req, res) => {
  try {
    const { roomId, candidateName } = req.body;
    if (!roomId || !roomId.trim()) {
      return res.status(400).json({ success: false, message: "Room ID is required" });
    }

    const room = await PeerInterview.findOne({ roomId: roomId.trim().toUpperCase() });
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    if (isRoomExpired(room)) {
      room.status = "ended";
      room.endedAt = room.endedAt || new Date();
      await room.save();
      return res.status(410).json({ success: false, message: "Room has expired due to inactivity" });
    }

    const isHost = Boolean(req.user && String(room.hostId) === String(req.user._id));

    if (!isHost) {
      const incomingName =
        (typeof candidateName === "string" && candidateName.trim()) ||
        req.user?.name ||
        "";

      if (!incomingName && !room.candidateName) {
        return res.status(400).json({ success: false, message: "Candidate name is required to join" });
      }

      // Enforce max 2 participants (host + 1 candidate)
      if (room.candidateId && req.user && String(room.candidateId) !== String(req.user._id)) {
        return res.status(403).json({
          success: false,
          message: "Room is locked (maximum 2 participants reached)",
        });
      }

      if (
        !room.candidateId &&
        room.candidateName &&
        incomingName &&
        room.candidateName.toLowerCase() !== incomingName.toLowerCase() &&
        room.status === "active"
      ) {
        return res.status(403).json({
          success: false,
          message: "Room is locked (maximum 2 participants reached)",
        });
      }

      if (req.user?._id && !room.candidateId) {
        room.candidateId = req.user._id;
      }
      if (incomingName) {
        room.candidateName = incomingName;
      }
    }

    room.lastActivityAt = new Date();
    await room.save();

    return res.status(200).json({
      success: true,
      role: isHost ? "interviewer" : "candidate",
      data: sanitizeRoomForRole(room, isHost),
    });
  } catch (error) {
    console.error("Join Peer Room Error:", error);
    return res.status(500).json({ success: false, message: "Failed to join room" });
  }
};

// ==========================================
// 4. Get Room State (For Reconnect / Refresh)
// ==========================================
export const getRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const room = await PeerInterview.findOne({ roomId: roomId?.trim().toUpperCase() });
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    const isHost = Boolean(req.user && String(room.hostId) === String(req.user._id));
    return res.status(200).json({
      success: true,
      role: isHost ? "interviewer" : "candidate",
      data: sanitizeRoomForRole(room, isHost),
    });
  } catch (error) {
    console.error("Get Peer Room Error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch room" });
  }
};

// ==========================================
// 5. Start Interview (Host Only)
// ==========================================
export const startRoom = async (req, res) => {
  try {
    const { roomId } = req.body;
    const room = await PeerInterview.findOne({ roomId: roomId?.trim().toUpperCase() });
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    if (String(room.hostId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Only the interviewer can start the session" });
    }

    if (!room.questions || room.questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Add at least 1 question before starting the interview",
      });
    }

    room.status = "active";
    room.activeQuestionIndex = 0;
    room.startedAt = room.startedAt || new Date();
    room.lastActivityAt = new Date();
    await room.save();

    return res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    console.error("Start Peer Room Error:", error);
    return res.status(500).json({ success: false, message: "Failed to start interview" });
  }
};

// ==========================================
// 6. End Interview (Host Only)
// ==========================================
export const endRoom = async (req, res) => {
  try {
    const { roomId } = req.body;
    const room = await PeerInterview.findOne({ roomId: roomId?.trim().toUpperCase() });
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    if (String(room.hostId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Only the interviewer can end the session" });
    }

    room.status = "ended";
    room.endedAt = room.endedAt || new Date();
    room.lastActivityAt = new Date();
    await room.save();

    return res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    console.error("End Peer Room Error:", error);
    return res.status(500).json({ success: false, message: "Failed to end interview" });
  }
};

// ==========================================
// 7. Submit Feedback (Host Only)
// ==========================================
export const submitFeedback = async (req, res) => {
  try {
    const {
      roomId,
      rating = 0,
      rubric = {},
      strengths = "",
      improvements = "",
      perQuestionNotes = [],
      summary = "",
    } = req.body;

    const room = await PeerInterview.findOne({ roomId: roomId?.trim().toUpperCase() });
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    if (String(room.hostId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Only the interviewer can submit feedback" });
    }

    room.status = "ended";
    room.endedAt = room.endedAt || new Date();
    room.lastActivityAt = new Date();
    room.feedback = {
      rating: Number(rating) || 0,
      rubric: {
        communication: Number(rubric.communication) || 0,
        problemSolving: Number(rubric.problemSolving) || 0,
        depth: Number(rubric.depth) || 0,
        confidence: Number(rubric.confidence) || 0,
      },
      strengths: typeof strengths === "string" ? strengths : "",
      improvements: typeof improvements === "string" ? improvements : "",
      perQuestionNotes: Array.isArray(perQuestionNotes) ? perQuestionNotes : [],
      summary: typeof summary === "string" ? summary : "",
      submittedAt: new Date(),
    };

    await room.save();

    return res.status(200).json({
      success: true,
      data: room,
    });
  } catch (error) {
    console.error("Submit Peer Feedback Error:", error);
    return res.status(500).json({ success: false, message: "Failed to submit feedback" });
  }
};

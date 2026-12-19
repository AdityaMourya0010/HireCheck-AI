import PeerInterview from "../models/peerInterview.model.js";
import { sanitizeRoomForRole } from "../controllers/peerInterview.controller.js";

// In-memory tracking: roomId -> Map<socketId, { socketId, role, name, userId }>
const roomParticipants = new Map();
// In-memory live timer tracking per room for reconnects
const roomTimers = new Map();

const getParticipantsList = (roomId) => {
  const map = roomParticipants.get(roomId);
  return map ? Array.from(map.values()) : [];
};

export const initPeerInterviewSocket = (io) => {
  const peerNs = io.of("/peer-interview");

  peerNs.on("connection", (socket) => {
    // ==========================================
    // JOIN ROOM (Max 2 participants + State Restore)
    // ==========================================
    socket.on("join-room", async ({ roomId, role = "candidate", name = "Participant", userId = null } = {}) => {
      try {
        const normalizedRoomId = roomId?.trim().toUpperCase();
        if (!normalizedRoomId) {
          socket.emit("room-error", { message: "Invalid room ID" });
          return;
        }

        const room = await PeerInterview.findOne({ roomId: normalizedRoomId });
        if (!room) {
          socket.emit("room-error", { message: "Room not found" });
          return;
        }

        if (!roomParticipants.has(normalizedRoomId)) {
          roomParticipants.set(normalizedRoomId, new Map());
        }

        const participantsMap = roomParticipants.get(normalizedRoomId);
        const normalizedRole = role === "interviewer" ? "interviewer" : "candidate";

        // Allow reconnect if same role replaces stale socket, otherwise enforce max 2 participants
        const existingSameRole = Array.from(participantsMap.values()).find(
          (p) => p.role === normalizedRole && p.socketId !== socket.id
        );

        if (!existingSameRole && participantsMap.size >= 2) {
          socket.emit("room-full", {
            roomId: normalizedRoomId,
            message: "Room is full. Maximum 2 participants allowed.",
          });
          return;
        }

        if (existingSameRole) {
          participantsMap.delete(existingSameRole.socketId);
        }

        socket.data.roomId = normalizedRoomId;
        socket.data.role = normalizedRole;
        socket.data.name = name;

        participantsMap.set(socket.id, {
          socketId: socket.id,
          role: normalizedRole,
          name,
          userId,
        });

        socket.join(normalizedRoomId);

        const isHost = normalizedRole === "interviewer";
        const sanitizedRoom = sanitizeRoomForRole(room, isHost);

        // Send restored room state to the joining/reconnecting user
        socket.emit("room-state", {
          room: sanitizedRoom,
          participants: getParticipantsList(normalizedRoomId),
          timer: roomTimers.get(normalizedRoomId) || null,
        });

        // Notify peer(s) in the room
        socket.to(normalizedRoomId).emit("participant-joined", {
          participant: {
            socketId: socket.id,
            role: normalizedRole,
            name,
          },
          participants: getParticipantsList(normalizedRoomId),
        });
      } catch (err) {
        console.error("Socket join-room error:", err);
        socket.emit("room-error", { message: "Failed to join room socket" });
      }
    });

    // ==========================================
    // LEAVE ROOM
    // ==========================================
    const handleLeave = () => {
      const { roomId, role, name } = socket.data || {};
      if (!roomId) return;

      const participantsMap = roomParticipants.get(roomId);
      if (participantsMap) {
        participantsMap.delete(socket.id);
        if (participantsMap.size === 0) {
          roomParticipants.delete(roomId);
        }
      }

      socket.leave(roomId);
      socket.to(roomId).emit("participant-left", {
        socketId: socket.id,
        role,
        name,
        participants: getParticipantsList(roomId),
      });

      socket.data.roomId = null;
    };

    socket.on("leave-room", handleLeave);
    socket.on("disconnect", handleLeave);

    // ==========================================
    // WEBRTC SIGNALING
    // ==========================================
    socket.on("webrtc-offer", ({ roomId, offer, peerId } = {}) => {
      const id = roomId?.trim().toUpperCase() || socket.data.roomId;
      if (!id) return;
      socket.to(id).emit("webrtc-offer", {
        offer,
        peerId,
        fromSocketId: socket.id,
        role: socket.data.role,
      });
    });

    socket.on("webrtc-answer", ({ roomId, answer, peerId } = {}) => {
      const id = roomId?.trim().toUpperCase() || socket.data.roomId;
      if (!id) return;
      socket.to(id).emit("webrtc-answer", {
        answer,
        peerId,
        fromSocketId: socket.id,
        role: socket.data.role,
      });
    });

    socket.on("webrtc-ice-candidate", ({ roomId, candidate } = {}) => {
      const id = roomId?.trim().toUpperCase() || socket.data.roomId;
      if (!id) return;
      socket.to(id).emit("webrtc-ice-candidate", {
        candidate,
        fromSocketId: socket.id,
      });
    });

    // ==========================================
    // QUESTION REVEAL & NAVIGATION (Host Only)
    // ==========================================
    socket.on("question-reveal", async ({ roomId, questionIndex = 0 } = {}) => {
      try {
        if (socket.data.role !== "interviewer") return;
        const id = roomId?.trim().toUpperCase() || socket.data.roomId;
        if (!id) return;

        const room = await PeerInterview.findOne({ roomId: id });
        if (!room || !room.questions.length) return;

        const safeIndex = Math.max(0, Math.min(Number(questionIndex) || 0, room.questions.length - 1));
        room.activeQuestionIndex = safeIndex;
        room.status = "active";
        room.startedAt = room.startedAt || new Date();
        room.lastActivityAt = new Date();
        await room.save();

        const currentQ = room.questions[safeIndex];
        const hintRevealed = (room.revealedHints || []).includes(safeIndex);

        peerNs.to(id).emit("question-reveal", {
          activeQuestionIndex: safeIndex,
          totalQuestions: room.questions.length,
          status: room.status,
          question: {
            text: currentQ.text,
            hint: hintRevealed ? currentQ.hint : "",
            hintRevealed,
            timeLimit: currentQ.timeLimit,
            marks: currentQ.marks,
            order: currentQ.order,
          },
        });
      } catch (err) {
        console.error("Socket question-reveal error:", err);
      }
    });

    socket.on("next-question", async ({ roomId } = {}) => {
      try {
        if (socket.data.role !== "interviewer") return;
        const id = roomId?.trim().toUpperCase() || socket.data.roomId;
        if (!id) return;

        const room = await PeerInterview.findOne({ roomId: id });
        if (!room || !room.questions.length) return;

        const nextIdx = Math.min((room.activeQuestionIndex || 0) + 1, room.questions.length - 1);
        room.activeQuestionIndex = nextIdx;
        room.lastActivityAt = new Date();
        await room.save();

        const nextQ = room.questions[nextIdx];
        const hintRevealed = (room.revealedHints || []).includes(nextIdx);

        peerNs.to(id).emit("next-question", {
          activeQuestionIndex: nextIdx,
          totalQuestions: room.questions.length,
          question: {
            text: nextQ.text,
            hint: hintRevealed ? nextQ.hint : "",
            hintRevealed,
            timeLimit: nextQ.timeLimit,
            marks: nextQ.marks,
            order: nextQ.order,
          },
        });
      } catch (err) {
        console.error("Socket next-question error:", err);
      }
    });

    socket.on("hint-reveal", async ({ roomId, questionIndex } = {}) => {
      try {
        if (socket.data.role !== "interviewer") return;
        const id = roomId?.trim().toUpperCase() || socket.data.roomId;
        if (!id) return;

        const room = await PeerInterview.findOne({ roomId: id });
        if (!room || !room.questions.length) return;

        const idx = typeof questionIndex === "number" ? questionIndex : room.activeQuestionIndex || 0;
        const targetQ = room.questions[idx];
        if (!targetQ) return;

        if (!room.revealedHints.includes(idx)) {
          room.revealedHints.push(idx);
        }
        room.lastActivityAt = new Date();
        await room.save();

        peerNs.to(id).emit("hint-reveal", {
          questionIndex: idx,
          hint: targetQ.hint || "",
        });
      } catch (err) {
        console.error("Socket hint-reveal error:", err);
      }
    });

    // ==========================================
    // SHARED PAD & PRIVATE NOTES
    // ==========================================
    socket.on("pad-update", async ({ roomId, content = "", padMode } = {}) => {
      try {
        const id = roomId?.trim().toUpperCase() || socket.data.roomId;
        if (!id) return;

        socket.to(id).emit("pad-update", {
          content,
          padMode,
          updatedBy: socket.data.role,
        });

        const updateFields = {
          sharedPad: content,
          lastActivityAt: new Date(),
        };
        if (padMode === "notepad" || padMode === "code") {
          updateFields.padMode = padMode;
        }
        await PeerInterview.updateOne({ roomId: id }, { $set: updateFields });
      } catch (err) {
        console.error("Socket pad-update error:", err);
      }
    });

    socket.on("private-note", async ({ roomId, privateNotes = "" } = {}) => {
      try {
        if (socket.data.role !== "interviewer") return;
        const id = roomId?.trim().toUpperCase() || socket.data.roomId;
        if (!id) return;

        await PeerInterview.updateOne(
          { roomId: id },
          { $set: { privateNotes, lastActivityAt: new Date() } }
        );

        // Confirm saved to interviewer only — NEVER emit to candidate
        socket.emit("private-note-saved", { savedAt: Date.now() });
      } catch (err) {
        console.error("Socket private-note error:", err);
      }
    });

    // ==========================================
    // TIMER CONTROLS (Host Only)
    // ==========================================
    socket.on("timer-start", ({ roomId, duration, remaining, questionIndex } = {}) => {
      if (socket.data.role !== "interviewer") return;
      const id = roomId?.trim().toUpperCase() || socket.data.roomId;
      if (!id) return;

      const timerState = {
        running: true,
        duration: Number(duration) || 300,
        remaining: typeof remaining === "number" ? remaining : Number(duration) || 300,
        questionIndex: typeof questionIndex === "number" ? questionIndex : 0,
        updatedAt: Date.now(),
      };
      roomTimers.set(id, timerState);
      peerNs.to(id).emit("timer-start", timerState);
    });

    socket.on("timer-pause", ({ roomId, remaining, questionIndex } = {}) => {
      if (socket.data.role !== "interviewer") return;
      const id = roomId?.trim().toUpperCase() || socket.data.roomId;
      if (!id) return;

      const prev = roomTimers.get(id) || {};
      const timerState = {
        ...prev,
        running: false,
        remaining: typeof remaining === "number" ? remaining : prev.remaining || 0,
        questionIndex: typeof questionIndex === "number" ? questionIndex : prev.questionIndex || 0,
        updatedAt: Date.now(),
      };
      roomTimers.set(id, timerState);
      peerNs.to(id).emit("timer-pause", timerState);
    });

    // ==========================================
    // OPTIONAL ANTI-CHEAT SOFT WARNING & END SESSION
    // ==========================================
    socket.on("tab-switch", ({ roomId } = {}) => {
      const id = roomId?.trim().toUpperCase() || socket.data.roomId;
      if (!id || socket.data.role !== "candidate") return;

      const participantsMap = roomParticipants.get(id);
      if (!participantsMap) return;
      for (const p of participantsMap.values()) {
        if (p.role === "interviewer") {
          peerNs.to(p.socketId).emit("candidate-tab-switch", {
            at: Date.now(),
            candidateName: socket.data.name,
          });
        }
      }
    });

    socket.on("end-session", async ({ roomId } = {}) => {
      try {
        if (socket.data.role !== "interviewer") return;
        const id = roomId?.trim().toUpperCase() || socket.data.roomId;
        if (!id) return;

        await PeerInterview.updateOne(
          { roomId: id },
          { $set: { status: "ended", endedAt: new Date(), lastActivityAt: new Date() } }
        );

        roomTimers.delete(id);
        peerNs.to(id).emit("end-session", {
          roomId: id,
          endedAt: new Date().toISOString(),
        });
      } catch (err) {
        console.error("Socket end-session error:", err);
      }
    });
  });
};

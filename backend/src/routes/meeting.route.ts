import express from "express";
import {
  createMeetingController,
  getWorkspaceMeetingsController,
  getMeetingByIdController,
  startMeetingController,
  endMeetingController,
  workspaceMeetingEventsController,
  deleteMeetingController,
  getMeetingStreamCredentialsController,
} from "../controllers/meeting.controller";

const router = express.Router();

// All routes here are already protected by isAuthenticated at the app level (index.ts)
router.post("/", createMeetingController);
router.get("/workspace/:workspaceId/events", workspaceMeetingEventsController);
router.get("/workspace/:workspaceId", getWorkspaceMeetingsController);
router.get("/:meetingId/stream-token", getMeetingStreamCredentialsController);
router.get("/:meetingId", getMeetingByIdController);
router.post("/:meetingId/start", startMeetingController);
router.post("/:meetingId/end", endMeetingController);
router.delete("/:meetingId", deleteMeetingController);

export default router;

import * as meetingService from "../services/meeting.service.js";
import { meetingIdFromRoomName, verifyWebhook } from "../services/livekit.service.js";
import ApiError from "../utils/ApiError.js";
import { sendSuccess } from "../utils/response.js";

export const webhook = async (req, res) => {
  const rawBody = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : "";

  let event;
  try {
    event = await verifyWebhook(rawBody, req.get("Authorization"));
  } catch {
    throw new ApiError(401, "Invalid webhook signature");
  }

  console.log(`livekit webhook: ${event.event}`);

  if (event.event === "participant_left") {
    const meetingId = meetingIdFromRoomName(event.room?.name);
    const userId = event.participant?.identity;
    if (meetingId && userId) {
      await meetingService.syncParticipantLeft({ meetingId, userId });
    }
  }

  sendSuccess(res, { received: true });
};
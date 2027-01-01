import Meeting, { MEETING_STATUS } from "../models/Meeting.js";
import ApiError from "../utils/ApiError.js";

export async function assertActiveParticipant({ meetingId, userId }) {
  const seat = await Meeting.exists({
    _id: meetingId,
    status: MEETING_STATUS.LIVE,
    participants: { $elemMatch: { user: userId, leftAt: null } },
  });

  if (!seat) {
    throw ApiError.forbidden("You are not in this live meeting");
  }
}
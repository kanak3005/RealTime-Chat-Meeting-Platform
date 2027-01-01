import { assertActiveParticipant } from "../services/participant.service.js";
import { parseSocketMeetingId } from "../validators/meeting.validator.js";
import { EVENTS } from "./events.js";
import { meetingRoom } from "./rooms.js";
import { withAck } from "./withAck.js";

export function registerMeetingHandlers(socket) {
  const leaveCurrentRoom = () => {
    const current = socket.data.meetingId;
    if (!current) return;
    socket.leave(meetingRoom(current));
    socket.data.meetingId = null;
  };

  socket.on(
    EVENTS.MEETING.JOIN,
    withAck(async (payload) => {
      const meetingId = parseSocketMeetingId(payload);
      await assertActiveParticipant({ meetingId, userId: socket.data.user.id });

      if (socket.data.meetingId !== meetingId) {
        leaveCurrentRoom();
        await socket.join(meetingRoom(meetingId));
        socket.data.meetingId = meetingId;
      }
      return { meetingId };
    })
  );

  socket.on(
    EVENTS.MEETING.LEAVE,
    withAck(async () => {
      leaveCurrentRoom();
      return {};
    })
  );
}
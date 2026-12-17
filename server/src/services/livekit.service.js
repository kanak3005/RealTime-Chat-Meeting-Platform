import {
  AccessToken,
  RoomServiceClient,
  WebhookReceiver,
} from "livekit-server-sdk";
import env from "../config/env.js";

const { url, apiKey, apiSecret } = env.livekit;

const TOKEN_TTL = "10m";
const ROOM_PREFIX = "meeting-";

const roomService = new RoomServiceClient(
  url.replace(/^ws/, "http"),
  apiKey,
  apiSecret
);
const webhookReceiver = new WebhookReceiver(apiKey, apiSecret);

export const roomNameFor = (meetingId) => `${ROOM_PREFIX}${meetingId}`;

export const meetingIdFromRoomName = (roomName) =>
  typeof roomName === "string" && roomName.startsWith(ROOM_PREFIX)
    ? roomName.slice(ROOM_PREFIX.length)
    : null;

export const createAccessToken = async ({ meetingId, userId, userName }) => {
  const token = new AccessToken(apiKey, apiSecret, {
    identity: String(userId),
    name: userName,
    ttl: TOKEN_TTL,
  });
  token.addGrant({
    room: roomNameFor(meetingId),
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  });
  return token.toJwt();
};

export const getConnectedIdentities = async (meetingId) => {
  const roomName = roomNameFor(meetingId);
  const rooms = await roomService.listRooms([roomName]);
  if (rooms.length === 0) return new Set();
  const participants = await roomService.listParticipants(roomName);
  return new Set(participants.map((participant) => participant.identity));
};

export const deleteRoom = async (meetingId) => {
  try {
    await roomService.deleteRoom(roomNameFor(meetingId));
  } catch (error) {
    console.error(`LiveKit deleteRoom failed for ${meetingId}:`, error.message);
  }
};

export const verifyWebhook = (rawBody, authHeader) =>
  webhookReceiver.receive(rawBody, authHeader);
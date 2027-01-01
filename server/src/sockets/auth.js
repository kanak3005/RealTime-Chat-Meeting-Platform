import { parse } from "cookie";
import User from "../models/User.js";
import { AUTH_COOKIE_NAME } from "../utils/cookie.js";
import { verifyToken } from "../utils/token.js";

const unauthorized = () => new Error("Unauthorized");

export async function authenticateSocket(socket, next) {
  try {
    const header = socket.handshake.headers.cookie;
    const token = header ? parse(header)[AUTH_COOKIE_NAME] : undefined;
    if (!token) return next(unauthorized());

    const { sub } = verifyToken(token);
    const user = await User.findById(sub);
    if (!user) return next(unauthorized());

    socket.data.user = { id: user.id, name: user.name };
    next();
  } catch {
    next(unauthorized());
  }
}
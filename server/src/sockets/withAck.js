import ApiError from "../utils/ApiError.js";

export function withAck(handler) {
  return async (...args) => {
    const last = args[args.length - 1];
    const ack = typeof last === "function" ? last : () => {};
    const payload = typeof args[0] === "function" ? undefined : args[0];

    try {
      const data = await handler(payload);
      ack({ ok: true, data });
    } catch (error) {
      if (error instanceof ApiError) {
        ack({ ok: false, message: error.message });
        return;
      }
      console.error("socket handler failed:", error);
      ack({ ok: false, message: "Something went wrong" });
    }
  };
}
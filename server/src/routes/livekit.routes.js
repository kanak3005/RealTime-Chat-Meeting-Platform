import express, { Router } from "express";
import { webhook } from "../controllers/livekit.controller.js";

const router = Router();

router.post("/", express.raw({ type: "*/*", limit: "1mb" }), webhook);

export default router;
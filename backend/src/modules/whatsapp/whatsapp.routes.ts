import { Router } from "express";
import { verifyWebhook, receiveMessage } from "./whatsapp.controller";

export const whatsappRoutes = Router();

whatsappRoutes.get("/webhook", verifyWebhook);
whatsappRoutes.post("/webhook", receiveMessage);

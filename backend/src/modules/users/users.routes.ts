import { Router } from "express";
import { createUser, listUsers } from "./users.controller";

export const userRoutes = Router();

userRoutes.post("/", createUser);
userRoutes.get("/", listUsers);

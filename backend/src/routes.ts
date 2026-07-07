import { Router } from "express";
import { userRoutes } from "./modules/users/users.routes";
import { transactionRoutes } from "./modules/transactions/transactions.routes";
import { whatsappRoutes } from "./modules/whatsapp/whatsapp.routes";

export const routes = Router();

routes.get("/", (_, res) => {
  res.json({
    project: "Finance AI",
    version: "0.1.0",
    status: "online"
  });
});

routes.use("/users", userRoutes);
routes.use("/transactions", transactionRoutes);
routes.use("/whatsapp", whatsappRoutes);

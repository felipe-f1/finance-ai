import { Router } from "express";
import { createTransaction, listTransactions, getMonthlySummary } from "./transactions.controller";

export const transactionRoutes = Router();

transactionRoutes.post("/", createTransaction);
transactionRoutes.get("/", listTransactions);
transactionRoutes.get("/summary/monthly", getMonthlySummary);

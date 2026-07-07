import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../../database/prisma";

const createTransactionSchema = z.object({
  phone: z.string().min(8),
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.number().positive(),
  description: z.string().optional(),
  categoryName: z.string().optional()
});

export async function createTransaction(req: Request, res: Response) {
  const data = createTransactionSchema.parse(req.body);

  const user = await prisma.user.findUnique({
    where: { phone: data.phone }
  });

  if (!user) {
    return res.status(404).json({ message: "Usuário não encontrado." });
  }

  let categoryId: string | undefined;

  if (data.categoryName) {
    const category = await prisma.category.upsert({
      where: { name: data.categoryName },
      update: {},
      create: {
        name: data.categoryName,
        type: data.type
      }
    });

    categoryId = category.id;
  }

  const transaction = await prisma.transaction.create({
    data: {
      userId: user.id,
      type: data.type,
      amount: data.amount,
      description: data.description,
      categoryId
    }
  });

  return res.status(201).json(transaction);
}

export async function listTransactions(req: Request, res: Response) {
  const phone = String(req.query.phone || "");

  const transactions = await prisma.transaction.findMany({
    where: phone ? { user: { phone } } : undefined,
    include: {
      category: true,
      user: true
    },
    orderBy: { happenedAt: "desc" },
    take: 20
  });

  return res.json(transactions);
}

export async function getMonthlySummary(req: Request, res: Response) {
  const phone = String(req.query.phone || "");

  if (!phone) {
    return res.status(400).json({ message: "Informe o telefone." });
  }

  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const transactions = await prisma.transaction.findMany({
    where: {
      user: { phone },
      happenedAt: { gte: start }
    }
  });

  const income = transactions
    .filter((item) => item.type === "INCOME")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const expense = transactions
    .filter((item) => item.type === "EXPENSE")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  return res.json({
    income,
    expense,
    balance: income - expense,
    totalTransactions: transactions.length
  });
}

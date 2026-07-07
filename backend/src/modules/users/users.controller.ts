import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../../database/prisma";

const createUserSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(8),
  email: z.string().email().optional()
});

export async function createUser(req: Request, res: Response) {
  const data = createUserSchema.parse(req.body);

  const user = await prisma.user.upsert({
    where: { phone: data.phone },
    update: {
      name: data.name,
      email: data.email
    },
    create: data
  });

  return res.status(201).json(user);
}

export async function listUsers(_: Request, res: Response) {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" }
  });

  return res.json(users);
}

import { Request, Response } from "express";
import { env } from "../../config/env";
import { parseFinancialMessage } from "./whatsapp.parser";
import { prisma } from "../../database/prisma";

export function verifyWebhook(req: Request, res: Response) {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === env.whatsappVerifyToken) {
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
}

export async function receiveMessage(req: Request, res: Response) {
  const { phone, name, message } = req.body;

  if (!phone || !message) {
    return res.status(400).json({
      message: "Envie phone e message para testar localmente."
    });
  }

  const user = await prisma.user.upsert({
    where: { phone },
    update: { name: name || "Usuário" },
    create: { phone, name: name || "Usuário" }
  });

  const parsed = parseFinancialMessage(message);

  if (parsed.action === "summary") {
    return res.json({
      reply: "Resumo mensal será calculado na próxima etapa."
    });
  }

  if (parsed.action === "unknown") {
    return res.json({
      reply: "Não entendi. Exemplo: gastei 35 almoço"
    });
  }

  const transaction = await prisma.transaction.create({
    data: {
      userId: user.id,
      type: parsed.type,
      amount: parsed.amount,
      description: parsed.description,
      source: "whatsapp"
    }
  });

  return res.json({
    reply: `${parsed.type === "INCOME" ? "Receita" : "Despesa"} registrada: R$ ${Number(transaction.amount).toFixed(2)}`
  });
}

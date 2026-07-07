type ParsedMessage =
  | {
      action: "create_transaction";
      type: "INCOME" | "EXPENSE";
      amount: number;
      description: string;
    }
  | {
      action: "summary";
    }
  | {
      action: "unknown";
    };

export function parseFinancialMessage(message: string): ParsedMessage {
  const text = message.toLowerCase();

  if (text.includes("resumo") || text.includes("saldo")) {
    return { action: "summary" };
  }

  const amountMatch = text.match(/(\d+[,.]?\d*)/);

  if (!amountMatch) {
    return { action: "unknown" };
  }

  const amount = Number(amountMatch[1].replace(",", "."));

  const incomeWords = ["recebi", "ganhei", "salário", "salario", "pix recebido"];
  const isIncome = incomeWords.some((word) => text.includes(word));

  const description = message
    .replace(/gastei/gi, "")
    .replace(/paguei/gi, "")
    .replace(/recebi/gi, "")
    .replace(/ganhei/gi, "")
    .replace(/r\$/gi, "")
    .replace(/\d+[,.]?\d*/g, "")
    .trim();

  return {
    action: "create_transaction",
    type: isIncome ? "INCOME" : "EXPENSE",
    amount,
    description
  };
}

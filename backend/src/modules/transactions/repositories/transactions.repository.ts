import { Injectable } from '@nestjs/common';
import { Prisma, TransactionType } from '@prisma/client';
import { PrismaService } from '../../../database/prisma/prisma.service';

@Injectable()
export class TransactionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    accountId: string,
    data: {
      type: TransactionType;
      amount: Prisma.Decimal.Value;
      description?: string;
      category?: string;
      date?: Date;
    },
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    return tx.transaction.create({
      data: {
        type: data.type,
        amount: data.amount,
        description: data.description,
        category: data.category,
        date: data.date,
        accountId,
      },
    });
  }

  async findById(id: string) {
    return this.prisma.transaction.findUnique({
      where: { id },
      include: { account: true },
    });
  }

  async findAllByUser(userId: string, filters: { accountId?: string; month?: number; year?: number }) {
    return this.prisma.transaction.findMany({
      where: {
        account: { userId },
        accountId: filters.accountId,
        date: buildDateRangeFilter(filters.month, filters.year),
      },
      orderBy: { date: 'desc' },
    });
  }

  async update(
    id: string,
    data: {
      type?: TransactionType;
      amount?: Prisma.Decimal.Value;
      description?: string;
      category?: string;
      date?: Date;
    },
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    return tx.transaction.update({
      where: { id },
      data,
    });
  }

  async delete(id: string, tx: Prisma.TransactionClient = this.prisma) {
    return tx.transaction.delete({
      where: { id },
    });
  }

  async getMonthlySummary(userId: string, month: number, year: number) {
    const dateFilter = buildDateRangeFilter(month, year);

    const [byType, byCategory] = await Promise.all([
      this.prisma.transaction.groupBy({
        by: ['type'],
        where: {
          account: { userId },
          date: dateFilter,
        },
        _sum: { amount: true },
      }),
      this.prisma.transaction.groupBy({
        by: ['category'],
        where: {
          account: { userId },
          type: TransactionType.EXPENSE,
          date: dateFilter,
        },
        _sum: { amount: true },
      }),
    ]);

    const income = byType.find((r) => r.type === TransactionType.INCOME)?._sum.amount ?? 0;
    const expenses = byType.find((r) => r.type === TransactionType.EXPENSE)?._sum.amount ?? 0;

    const expensesByCategory = byCategory.map((r) => ({
      category: r.category ?? 'Sem categoria',
      amount: r._sum.amount ?? 0,
    }));

    return { income, expenses, expensesByCategory };
  }
}

function buildDateRangeFilter(month?: number, year?: number) {
  if (!month && !year) return undefined;

  const now = new Date();
  const targetYear = year ?? now.getFullYear();
  const targetMonth = (month ?? now.getMonth() + 1) - 1;

  return {
    gte: new Date(targetYear, targetMonth, 1),
    lt: new Date(targetYear, targetMonth + 1, 1),
  };
}

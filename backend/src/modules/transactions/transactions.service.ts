import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, TransactionType } from '@prisma/client';

import { PrismaService } from '../../database/prisma/prisma.service';
import { AccountsService } from '../accounts/accounts.service';
import { AccountsRepository } from '../accounts/repositories/accounts.repository';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { MonthlySummaryQueryDto } from './dto/monthly-summary-query.dto';
import { QueryTransactionDto } from './dto/query-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { TransactionsRepository } from './repositories/transactions.repository';

function signedAmount(type: TransactionType, amount: Prisma.Decimal.Value) {
  return type === TransactionType.EXPENSE ? new Prisma.Decimal(amount).negated() : new Prisma.Decimal(amount);
}

@Injectable()
export class TransactionsService {
  constructor(
    private readonly transactionsRepository: TransactionsRepository,
    private readonly accountsRepository: AccountsRepository,
    private readonly accountsService: AccountsService,
    private readonly prisma: PrismaService,
  ) {}

  async create(userId: string, data: CreateTransactionDto) {
    await this.accountsService.findOne(userId, data.accountId);

    return this.prisma.$transaction(async (tx) => {
      const transaction = await this.transactionsRepository.create(
        data.accountId,
        {
          type: data.type,
          amount: data.amount,
          description: data.description,
          category: data.category,
          date: data.date ? new Date(data.date) : undefined,
        },
        tx,
      );

      await this.accountsRepository.incrementBalance(
        data.accountId,
        signedAmount(data.type, data.amount),
        tx,
      );

      return transaction;
    });
  }

  async findAll(userId: string, query: QueryTransactionDto) {
    if (query.accountId) {
      await this.accountsService.findOne(userId, query.accountId);
    }

    return this.transactionsRepository.findAllByUser(userId, query);
  }

  async findOne(userId: string, id: string) {
    const transaction = await this.transactionsRepository.findById(id);

    if (!transaction) {
      throw new NotFoundException('Transação não encontrada.');
    }

    if (transaction.account.userId !== userId) {
      throw new ForbiddenException('Você não tem acesso a esta transação.');
    }

    return transaction;
  }

  async update(userId: string, id: string, data: UpdateTransactionDto) {
    const transaction = await this.findOne(userId, id);

    return this.prisma.$transaction(async (tx) => {
      const revertAmount = signedAmount(transaction.type, transaction.amount).negated();
      const newType = data.type ?? transaction.type;
      const newAmount = data.amount ?? transaction.amount;

      await this.accountsRepository.incrementBalance(transaction.accountId, revertAmount, tx);
      await this.accountsRepository.incrementBalance(
        transaction.accountId,
        signedAmount(newType, newAmount),
        tx,
      );

      return this.transactionsRepository.update(
        id,
        {
          type: data.type,
          amount: data.amount,
          description: data.description,
          category: data.category,
          date: data.date ? new Date(data.date) : undefined,
        },
        tx,
      );
    });
  }

  async remove(userId: string, id: string) {
    const transaction = await this.findOne(userId, id);

    return this.prisma.$transaction(async (tx) => {
      const revertAmount = signedAmount(transaction.type, transaction.amount).negated();

      await this.accountsRepository.incrementBalance(transaction.accountId, revertAmount, tx);

      return this.transactionsRepository.delete(id, tx);
    });
  }

  async monthlySummary(userId: string, query: MonthlySummaryQueryDto) {
    const now = new Date();
    const month = query.month ?? now.getMonth() + 1;
    const year = query.year ?? now.getFullYear();

    const { income, expenses, expensesByCategory } = await this.transactionsRepository.getMonthlySummary(
      userId,
      month,
      year,
    );

    const incomeDecimal = new Prisma.Decimal(income);
    const expensesDecimal = new Prisma.Decimal(expenses);

    return {
      month,
      year,
      income: incomeDecimal,
      expenses: expensesDecimal,
      balance: incomeDecimal.minus(expensesDecimal),
      expensesByCategory: expensesByCategory.map((c) => ({
        category: c.category,
        amount: new Prisma.Decimal(c.amount),
      })),
    };
  }
}

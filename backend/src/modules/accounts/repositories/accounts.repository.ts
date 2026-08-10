import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../database/prisma/prisma.service';
import { CreateAccountDto } from '../dto/create-account.dto';
import { UpdateAccountDto } from '../dto/update-account.dto';

@Injectable()
export class AccountsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, data: CreateAccountDto) {
    return this.prisma.account.create({
      data: {
        name: data.name,
        color: data.color,
        icon: data.icon,
        userId,
      },
    });
  }

  async findAllByUser(userId: string) {
    return this.prisma.account.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findById(id: string) {
    return this.prisma.account.findUnique({
      where: { id },
    });
  }

  async update(id: string, data: UpdateAccountDto) {
    return this.prisma.account.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return this.prisma.account.delete({
      where: { id },
    });
  }

  async incrementBalance(
    id: string,
    amount: Prisma.Decimal.Value,
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    return tx.account.update({
      where: { id },
      data: {
        balance: {
          increment: amount,
        },
      },
    });
  }
}
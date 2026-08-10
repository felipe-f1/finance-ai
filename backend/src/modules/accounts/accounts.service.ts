import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { AccountsRepository } from './repositories/accounts.repository';

@Injectable()
export class AccountsService {
  constructor(private readonly accountsRepository: AccountsRepository) {}

  async create(userId: string, data: CreateAccountDto) {
    return this.accountsRepository.create(userId, data);
  }

  async findAll(userId: string) {
    return this.accountsRepository.findAllByUser(userId);
  }

  async findOne(userId: string, id: string) {
    const account = await this.accountsRepository.findById(id);

    if (!account) {
      throw new NotFoundException('Conta não encontrada.');
    }

    if (account.userId !== userId) {
      throw new ForbiddenException('Você não tem acesso a esta conta.');
    }

    return account;
  }

  async update(userId: string, id: string, data: UpdateAccountDto) {
    await this.findOne(userId, id);

    return this.accountsRepository.update(id, data);
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);

    return this.accountsRepository.delete(id);
  }
}

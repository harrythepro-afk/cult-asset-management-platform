import bcrypt from 'bcryptjs';
import { UserRepository } from '../repositories/user.repository';
import { AuditLogService } from './auditLog.service';
import { ApiError } from '../utils/apiError';
import { AuditAction, Prisma } from '@prisma/client';
import { excludeFields } from '../utils/helpers';

export class UserService {
  private userRepository = new UserRepository();
  private auditLogService = new AuditLogService();

  async getUserById(id: string) {
    const user = await this.userRepository.findById(id);
    if (!user || user.deletedAt) {
      throw ApiError.notFound('User not found');
    }
    return excludeFields(user, ['password']);
  }

  async getUsers(params: {
    skip: number;
    take: number;
    search?: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    departmentId?: string;
  }) {
    const users = await this.userRepository.findMany(params);
    const total = await this.userRepository.count(params);
    const sanitizedUsers = users.map((u) => excludeFields(u, ['password']));
    return { data: sanitizedUsers, total };
  }

  async createUser(data: any, operatorId: string) {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw ApiError.conflict('Email is already in use');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await this.userRepository.create({
      email: data.email,
      password: hashedPassword,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone || null,
      avatar: data.avatar || null,
      role: { connect: { id: data.roleId } },
      ...(data.departmentId ? { department: { connect: { id: data.departmentId } } } : {}),
    });

    const sanitized = excludeFields(user, ['password']);

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.CREATE,
      entity: 'User',
      entityId: user.id,
      newValues: sanitized,
    });

    return sanitized;
  }

  async updateUser(id: string, data: any, operatorId: string) {
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser || existingUser.deletedAt) {
      throw ApiError.notFound('User not found');
    }

    if (data.email && data.email !== existingUser.email) {
      const emailTaken = await this.userRepository.findByEmail(data.email);
      if (emailTaken) {
        throw ApiError.conflict('Email is already in use');
      }
    }

    const updateData: Prisma.UserUpdateInput = {
      ...(data.email ? { email: data.email } : {}),
      ...(data.firstName ? { firstName: data.firstName } : {}),
      ...(data.lastName ? { lastName: data.lastName } : {}),
      ...(data.phone !== undefined ? { phone: data.phone } : {}),
      ...(data.avatar !== undefined ? { avatar: data.avatar } : {}),
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      ...(data.roleId ? { role: { connect: { id: data.roleId } } } : {}),
      ...(data.departmentId !== undefined
        ? data.departmentId
          ? { department: { connect: { id: data.departmentId } } }
          : { department: { disconnect: true } }
        : {}),
    };

    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    const updatedUser = await this.userRepository.update(id, updateData);
    const sanitized = excludeFields(updatedUser, ['password']);

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.UPDATE,
      entity: 'User',
      entityId: id,
      oldValues: excludeFields(existingUser, ['password']),
      newValues: sanitized,
    });

    return sanitized;
  }

  async deleteUser(id: string, operatorId: string) {
    const user = await this.userRepository.findById(id);
    if (!user || user.deletedAt) {
      throw ApiError.notFound('User not found');
    }

    await this.userRepository.softDelete(id);

    // Revoke refresh tokens on deletion
    await this.userRepository.deleteUserRefreshTokens(id);

    await this.auditLogService.log({
      userId: operatorId,
      action: AuditAction.DELETE,
      entity: 'User',
      entityId: id,
    });
  }
}

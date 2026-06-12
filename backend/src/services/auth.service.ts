import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UserRepository } from '../repositories/user.repository';
import { AuditLogService } from './auditLog.service';
import { ApiError } from '../utils/apiError';
import { LoginResponse, TokenPayload } from '../types';
import { AuditAction, RoleName } from '@prisma/client';
import { prisma } from '../config/database';
import { parseRefreshExpiresIn } from '../utils/helpers';

export class AuthService {
  private userRepository = new UserRepository();
  private auditLogService = new AuditLogService();

  async getMe(userId: string) {
    console.log('DEBUG [AuthService.getMe]: calling findById for userId:', userId);
    const user = await this.userRepository.findById(userId);
    console.log('DEBUG [AuthService.getMe]: found user email:', user?.email);
    if (!user || !user.isActive || user.deletedAt) {
      throw ApiError.unauthorized('User not found or inactive');
    }
    const { password, ...safeUser } = user;
    return safeUser;
  }

  async register(data: any) {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw ApiError.conflict('Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    let roleId = data.roleId;
    if (!roleId) {
      const defaultRole = await prisma.role.findUnique({
        where: { name: RoleName.EMPLOYEE },
      });
      if (!defaultRole) {
        throw ApiError.internal('Default EMPLOYEE role not found in database');
      }
      roleId = defaultRole.id;
    }

    const user = await this.userRepository.create({
      email: data.email,
      password: hashedPassword,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone || null,
      avatar: data.avatar || null,
      role: { connect: { id: roleId } },
      ...(data.departmentId ? { department: { connect: { id: data.departmentId } } } : {}),
    });

    // Log the user registration
    await this.auditLogService.log({
      userId: user.id,
      action: AuditAction.CREATE,
      entity: 'User',
      entityId: user.id,
      newValues: { email: user.email, role: user.role.name },
    });

    return user;
  }

  async login(params: {
    email: string;
    password: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<LoginResponse> {
    const { email, password, ipAddress, userAgent } = params;

    const user = await this.userRepository.findByEmail(email);
    if (!user || !user.isActive || user.deletedAt) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    // Generate tokens
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role.name as RoleName,
    };

    const accessToken = jwt.sign(tokenPayload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as any,
    });

    const refreshToken = jwt.sign(tokenPayload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as any,
    });

    const refreshExpiryMs = parseRefreshExpiresIn(env.JWT_REFRESH_EXPIRES_IN);
    const expiresAt = new Date(Date.now() + refreshExpiryMs);

    await this.userRepository.createRefreshToken(user.id, refreshToken, expiresAt);

    await this.auditLogService.log({
      userId: user.id,
      action: AuditAction.LOGIN,
      entity: 'User',
      entityId: user.id,
      ipAddress,
      userAgent,
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role.name as RoleName,
      },
    };
  }

  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const storedToken = await this.userRepository.findRefreshToken(refreshToken);
    if (!storedToken || storedToken.expiresAt < new Date()) {
      if (storedToken) {
        await this.userRepository.deleteRefreshToken(refreshToken);
      }
      throw ApiError.unauthorized('Invalid or expired refresh token');
    }

    let decoded: TokenPayload;
    try {
      decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as TokenPayload;
    } catch (err) {
      await this.userRepository.deleteRefreshToken(refreshToken);
      throw ApiError.unauthorized('Invalid refresh token signature');
    }

    const user = storedToken.user;

    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role.name as RoleName,
    };

    const newAccessToken = jwt.sign(tokenPayload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as any,
    });

    // Rotate refresh token
    const newRefreshToken = jwt.sign(tokenPayload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as any,
    });

    await this.userRepository.deleteRefreshToken(refreshToken);
    const refreshExpiryMs = parseRefreshExpiresIn(env.JWT_REFRESH_EXPIRES_IN);
    const expiresAt = new Date(Date.now() + refreshExpiryMs);
    await this.userRepository.createRefreshToken(user.id, newRefreshToken, expiresAt);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(refreshToken: string, userId: string): Promise<void> {
    try {
      await this.userRepository.deleteRefreshToken(refreshToken);
    } catch (error) {
      // Ignore token deletion if already gone
    }

    await this.auditLogService.log({
      userId,
      action: AuditAction.LOGOUT,
      entity: 'User',
      entityId: userId,
    });
  }

  async changePassword(userId: string, currentPassword: any, newPassword: any): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      throw ApiError.badRequest('Incorrect current password');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.userRepository.update(userId, { password: hashedPassword });

    // Invalidate refresh tokens on password change for security
    await this.userRepository.deleteUserRefreshTokens(userId);

    await this.auditLogService.log({
      userId,
      action: AuditAction.UPDATE,
      entity: 'User',
      entityId: userId,
      newValues: { passwordChanged: true },
    });
  }
}

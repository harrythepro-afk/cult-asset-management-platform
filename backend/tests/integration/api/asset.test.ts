import request from 'supertest';
import app from '../../../src/app';
import { prisma } from '../../../src/config/database';
import jwt from 'jsonwebtoken';
import { env } from '../../../src/config/env';

jest.mock('../../../src/config/database', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
    asset: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
  },
  connectDatabase: jest.fn(),
  disconnectDatabase: jest.fn(),
}));

jest.mock('../../../src/config/socket', () => ({
  initializeSocket: jest.fn(),
  sendToUser: jest.fn(),
  broadcast: jest.fn(),
  getIO: jest.fn(),
}));

describe('Asset API Integration Tests', () => {
  let token: string;

  beforeEach(() => {
    jest.clearAllMocks();
    token = jwt.sign(
      { userId: 'admin-123', email: 'admin@cultplatform.com', role: 'ADMIN' },
      env.JWT_SECRET
    );
  });

  describe('GET /api/v1/assets', () => {
    it('should return 401 if unauthorized', async () => {
      const res = await request(app).get('/api/v1/assets');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Access token is missing');
    });

    it('should return list of assets for authorized admin', async () => {
      const mockUser = {
        id: 'admin-123',
        email: 'admin@cultplatform.com',
        isActive: true,
        deletedAt: null,
        role: {
          name: 'ADMIN',
          permissions: [], // ADMIN bypasses all permissions checks
        },
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.asset.findMany as jest.Mock).mockResolvedValue([
        {
          id: 'asset-123',
          name: 'MacBook Pro',
          assetTag: 'AST-LAP-001',
          status: 'AVAILABLE',
          condition: 'NEW',
        },
      ]);
      (prisma.asset.count as jest.Mock).mockResolvedValue(1);

      const res = await request(app)
        .get('/api/v1/assets')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data[0].name).toBe('MacBook Pro');
    });
  });
});

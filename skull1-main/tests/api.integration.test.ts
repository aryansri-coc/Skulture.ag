/// <reference types="jest" />
import request from 'supertest';
import app from '../src/app';
import { prisma } from '../src/config/database';

describe('Skulture API Integration Tests', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('Health & Security Endpoints', () => {
    it('GET /api/health returns 200 with connected database', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.status).toBe('healthy');
      expect(res.body.database).toBe('connected');
    });

    it('GET /api/version returns 200', async () => {
      const res = await request(app).get('/api/version');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.version).toBe('1.0.0');
    });

    it('GET /api/test-email rejects unauthenticated requests with 401', async () => {
      const res = await request(app).get('/api/test-email');
      expect(res.status).toBe(401);
    });
  });

  describe('Products API', () => {
    it('GET /api/products returns 200 and product list', async () => {
      const res = await request(app).get('/api/products?limit=5');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('Auth & Orders Protection', () => {
    it('POST /api/auth/login rejects invalid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nonexistent@example.com', password: 'WrongPassword123!' });
      expect([400, 401]).toContain(res.status);
      expect(res.body.success).toBe(false);
    });

    it('POST /api/orders rejects unauthenticated requests with 401', async () => {
      const res = await request(app)
        .post('/api/orders')
        .send({ addressId: 'test', paymentMethod: 'CARD' });
      expect(res.status).toBe(401);
    });
  });
});

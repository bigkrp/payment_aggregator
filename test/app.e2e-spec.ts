import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { AppE2EModule } from './app-e2e.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect("Hello it's a payment system!");
  });
});

describe('Payment System E2E Flow', () => {
  let app: INestApplication<App>;

  const mockData = {
    settings: {
      commissionRate: 0.1,
      fixedCommission: 50,
      blockRate: 0.05,
    },
    shop: {
      name: 'Test Shop',
      commissionRate: 0.08,
    },
    payments: [{ amount: 1000 }, { amount: 2000 }],
    expectedCalculations: {
      payment1: {
        systemFee: 150,
        aggregatorEarnings: 80,
        blockedAmount: 50,
        processedAvailableAmount: 720,
        completedAvailableAmount: 770,
      },
      payment2: {
        systemFee: 250,
        aggregatorEarnings: 160,
        blockedAmount: 100,
        processedAvailableAmount: 1490,
        completedAvailableAmount: 1590,
      },
      totalPayout: 2360,
      platformBalance: 400,
    },
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppE2EModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should complete full payment flow', async () => {
    let shopId: number;
    let payment1Id: number;
    let payment2Id: number;

    await request(app.getHttpServer())
      .post('/settings')
      .send(mockData.settings)
      .expect(201)
      .expect(res => {
        expect((res.body as { status: string }).status).toBe('success');
      });

    await request(app.getHttpServer())
      .post('/shops')
      .send(mockData.shop)
      .expect(201)
      .expect(res => {
        const body = res.body as { status: string; data: { id: number } };
        expect(body.status).toBe('success');
        expect(body.data.id).toBeDefined();
        shopId = body.data.id;
      });

    await request(app.getHttpServer())
      .post('/payments')
      .send({
        shopId: shopId,
        amount: mockData.payments[0].amount,
      })
      .expect(201)
      .expect(res => {
        const body = res.body as { status: string; data: { id: number } };
        expect(body.status).toBe('success');
        expect(body.data.id).toBeDefined();
        payment1Id = body.data.id;
      });

    await request(app.getHttpServer())
      .post('/payments')
      .send({
        shopId: shopId,
        amount: mockData.payments[1].amount,
      })
      .expect(201)
      .expect(res => {
        const body = res.body as { status: string; data: { id: number } };
        expect(body.status).toBe('success');
        expect(body.data.id).toBeDefined();
        payment2Id = body.data.id;
      });

    await request(app.getHttpServer())
      .patch('/payments/process')
      .send({
        ids: [payment1Id, payment2Id],
      })
      .expect(200)
      .expect(res => {
        const body = res.body as { status: string; data: number[] };
        expect(body.status).toBe('success');
        expect(body.data).toHaveLength(2);
        expect(body.data).toContain(payment1Id);
        expect(body.data).toContain(payment2Id);
      });

    await request(app.getHttpServer())
      .patch('/payments/complete')
      .send({
        ids: [payment1Id, payment2Id],
      })
      .expect(200)
      .expect(res => {
        const body = res.body as { status: string; data: number[] };
        expect(body.status).toBe('success');
        expect(body.data).toHaveLength(2);
        expect(body.data).toContain(payment1Id);
        expect(body.data).toContain(payment2Id);
      });

    await request(app.getHttpServer())
      .post('/payouts')
      .send({
        shopId: shopId,
      })
      .expect(201)
      .expect(res => {
        const body = res.body as {
          status: string;
          data: {
            id: number;
            amount: number;
            payments: Array<{ id: number; availableAmount: number }>;
          };
        };
        expect(body.status).toBe('success');
        expect(body.data.id).toBeDefined();
        expect(body.data.amount).toBe(
          mockData.expectedCalculations.totalPayout,
        );
        expect(body.data.payments).toHaveLength(2);

        const payment1InPayout = body.data.payments.find(
          p => p.id === payment1Id,
        );
        const payment2InPayout = body.data.payments.find(
          p => p.id === payment2Id,
        );

        expect(payment1InPayout?.availableAmount).toBe(
          mockData.expectedCalculations.payment1.completedAvailableAmount,
        );
        expect(payment2InPayout?.availableAmount).toBe(
          mockData.expectedCalculations.payment2.completedAvailableAmount,
        );
      });

    await request(app.getHttpServer())
      .get('/payouts/balance')
      .expect(200)
      .expect(res => {
        const body = res.body as { status: string; data: number };
        expect(body.status).toBe('success');
        expect(body.data).toBe(mockData.expectedCalculations.platformBalance);
      });
  });
});

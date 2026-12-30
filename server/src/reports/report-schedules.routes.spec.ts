import request from 'supertest';
import { bootTestApp, TestApp, seedTestDatabase } from '../test/test-app';

// Schedules list their recipients' email addresses, so only the roles that may create one can read them.
describe('GET /reports/schedules', () => {
  let app: TestApp;

  const tokenFor = async (email: string) => {
    const user = await app.connection.collection('users').findOne({ email });
    if (!user) throw new Error(`Seeded user ${email} not found`);
    return app.jwtService.sign({ sub: user._id.toString(), email, orgId: String(user.organizationId), role: user.role });
  };

  beforeAll(async () => {
    app = await bootTestApp();
    await seedTestDatabase(app.connection);
  }, 30000);

  afterAll(async () => {
    await app.close();
  });

  it('answers an Organization Admin', async () => {
    await request(app.getHttpServer())
      .get('/reports/schedules')
      .set('Authorization', `Bearer ${await tokenFor('admin@bharatfoods.com')}`)
      .expect(200);
  });

  it.each(['nsm@bharatfoods.com', 'owner@saketdist.com'])('refuses %s, who can only run reports', async (email) => {
    await request(app.getHttpServer())
      .get('/reports/schedules')
      .set('Authorization', `Bearer ${await tokenFor(email)}`)
      .expect(403);
  });
});

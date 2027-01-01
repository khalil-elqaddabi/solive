import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { hash } from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { LoggingInterceptor } from './../src/common/interceptors/logging.interceptor.js';
import { TransformInterceptor } from './../src/common/interceptors/transform.interceptor.js';
import { Role } from './../src/common/enums/role.enum.js';
import { UserSchema } from './../src/users/schemas/user.schema.js';

const E2E_DB = 'solive-e2e';

/**
 * Force a dedicated test database so e2e tests never touch the real
 * `solive` database, even if MONGO_URI points to it.
 */
function withE2eDatabase(uri: string): string {
  try {
    const url = new URL(uri);
    url.pathname = `/${E2E_DB}`;
    return url.toString();
  } catch {
    return uri;
  }
}

describe('Solive API (e2e)', () => {
  let app: INestApplication<App> | undefined;
  let mongo: MongoMemoryServer | undefined;
  let chefToken: string;

  beforeAll(async () => {
    // If MONGO_URI is set (e.g. the Docker solive-mongo container), use that
    // real MongoDB. This avoids the mongodb-memory-server binary, which
    // needs system libraries (libcrypto.so.3) not present everywhere.
    // Otherwise fall back to an in-memory MongoDB.
    let uri: string;
    if (process.env.MONGO_URI) {
      uri = withE2eDatabase(process.env.MONGO_URI);
    } else {
      mongo = await MongoMemoryServer.create();
      uri = mongo.getUri(E2E_DB);
    }
    process.env.MONGO_URI = uri;
    process.env.JWT_SECRET = 'e2e-test-secret';
    process.env.JWT_EXPIRES_IN = '1d';

    // Seed the demo users in the dedicated e2e database only.
    // `solive-e2e` is dropped first so reruns are clean; the real
    // `solive` database is never touched.
    const connection = await mongoose.createConnection(uri).asPromise();
    if (connection.db?.databaseName === E2E_DB) {
      await connection.db.dropDatabase();
    }
    const UserModel = connection.model('User', UserSchema);
    const password = await hash('Solive123!', 10);
    await UserModel.insertMany([
      { name: 'Admin Solive', email: 'admin@solive.ma', password, role: Role.ADMIN },
      { name: 'Conducteur Solive', email: 'conducteur@solive.ma', password, role: Role.CONDUCTEUR },
      { name: 'Chef Solive', email: 'chef@solive.ma', password, role: Role.CHEF_CHANTIER },
    ]);
    await connection.close();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    // Same global setup as src/main.ts
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalInterceptors(new LoggingInterceptor(), new TransformInterceptor());
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    await mongo?.stop();
  });

  it('GET /api/health -> 200 wrapped', async () => {
    const res = await request(app!.getHttpServer()).get('/api/health').expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });

  it('POST /api/auth/login wrong credentials -> 401', async () => {
    await request(app!.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'chef@solive.ma', password: 'wrong-password' })
      .expect(401);
  });

  it('POST /api/auth/login seeded chef -> 201 with token', async () => {
    const res = await request(app!.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'chef@solive.ma', password: 'Solive123!' })
      .expect(201); // POST Nest par défaut
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.user.role).toBe(Role.CHEF_CHANTIER);
    chefToken = res.body.data.accessToken as string;
  });

  it('GET /api/chantiers without token -> 401', async () => {
    await request(app!.getHttpServer()).get('/api/chantiers').expect(401);
  });

  it('GET /api/chantiers with chef token -> 200', async () => {
    const res = await request(app!.getHttpServer())
      .get('/api/chantiers')
      .set('Authorization', `Bearer ${chefToken}`)
      .expect(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.items)).toBe(true);
  });
});

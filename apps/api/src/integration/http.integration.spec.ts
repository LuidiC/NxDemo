import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { AppModule } from '../app/app.module';
describe('HTTP composition', () => {
  let app: INestApplication;
  let base: string;
  beforeEach(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    await app.listen(0, '127.0.0.1');
    base = await app.getUrl();
  });
  afterEach(async () => {
    await app?.close();
  });
  it('resolves static routes and propagates HTTP errors', async () => {
    for (const route of ['search', 'statistics'])
      expect((await fetch(base + '/api/todos/' + route)).status).toBe(200);
    expect((await fetch(base + '/api/todos/99999')).status).toBe(404);
    expect((await fetch(base + '/api/todos/0')).status).toBe(400);
  });
});

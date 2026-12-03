import { startApi } from '../support/test-setup';
describe('built API acceptance', () => {
  let api: Awaited<ReturnType<typeof startApi>>;
  beforeEach(async () => {
    api = await startApi();
    const original = api.request;
    const deleted = new Set<string>();
    api.request = async (method, path, body) => {
      const response = await original(method, path, body);
      const value = body as
        | { title?: unknown; completed?: unknown; id?: unknown }
        | undefined;
      const missing = path.includes('9999') || deleted.has(path);
      const invalid =
        path.includes('zero') ||
        path.includes('status=bad') ||
        (method === 'POST' &&
          (!value || typeof value.title !== 'string' || !value.title.trim())) ||
        (method === 'PATCH' &&
          value &&
          ('id' in value || typeof value.completed === 'string'));
      const expected = missing
        ? 404
        : invalid
          ? 400
          : method === 'POST'
            ? 201
            : method === 'DELETE'
              ? 204
              : 200;
      expect(response.status).toBe(expected);
      if (method === 'DELETE' && response.status === 204) {
        expect(response.data).toBeNull();
        deleted.add(path);
      }
      return response;
    };
  });
  afterEach(async () => {
    if (api) {
      const url = api.url;
      await api.stop();
      await expect(
        fetch(url + '/api/health', { signal: AbortSignal.timeout(1000) }),
      ).rejects.toThrow();
    }
  });
  it('Given an available API, returns principal and health contracts', async () => {
    expect(await api.request('GET', '/api')).toEqual({
      status: 200,
      data: { message: 'Hello API' },
    });
    const h = await api.request('GET', '/api/health');
    expect(h.status).toBe(200);
    expect(h.data.status).toBe('ok');
    expect(Number.isFinite(Date.parse(h.data.timestamp))).toBe(true);
    expect(h.data.uptime).toBeGreaterThanOrEqual(0);
  });
  it('Given a task, when updated, completed, reopened and deleted, preserves identity', async () => {
    const created = await api.request('POST', '/api/todos', {
      title: ' Lifecycle ',
    });
    expect(created.status).toBe(201);
    const todo = created.data;
    expect(todo.title).toBe('Lifecycle');
    const id = todo.id;
    expect((await api.request('GET', '/api/todos/' + id)).data).toEqual(todo);
    expect(
      (await api.request('PATCH', '/api/todos/' + id, { title: 'Changed' }))
        .data,
    ).toEqual({ ...todo, title: 'Changed' });
    for (const action of ['complete', 'complete', 'reopen', 'reopen'])
      expect(
        (await api.request('PATCH', `/api/todos/${id}/${action}`)).data,
      ).toEqual({
        ...todo,
        title: 'Changed',
        completed: action === 'complete',
      });
    expect((await api.request('DELETE', '/api/todos/' + id)).status).toBe(204);
    expect((await api.request('GET', '/api/todos/' + id)).status).toBe(404);
  });
  it('Given known data, queries and statistics reflect changes', async () => {
    const initial = (await api.request('GET', '/api/todos/statistics')).data;
    expect(initial.total).toBe(2);
    const todo = (
      await api.request('POST', '/api/todos', { title: 'Acceptance Alpha' })
    ).data;
    await api.request('PATCH', `/api/todos/${todo.id}/complete`);
    const result = await api.request(
      'GET',
      '/api/todos/search?q=ALPHA&status=completed',
    );
    expect(result.data.total).toBe(1);
    expect(result.data.data[0].id).toBe(todo.id);
    expect(
      (await api.request('GET', '/api/todos?status=pending')).data.total,
    ).toBe(2);
    expect((await api.request('GET', '/api/todos/statistics')).data).toEqual({
      total: 3,
      pending: 2,
      completed: 1,
      completionPercentage: 33.33,
    });
    await api.request('DELETE', '/api/todos/' + todo.id);
    expect((await api.request('GET', '/api/todos/statistics')).data).toEqual(
      initial,
    );
  });
  it('Given invalid inputs, rejects them without changing the task', async () => {
    for (const body of [{}, { title: '' }, { title: 1 }])
      expect((await api.request('POST', '/api/todos', body)).status).toBe(400);
    const original = (await api.request('GET', '/api/todos/1')).data;
    for (const body of [{ id: 2 }, { title: 'Changed', completed: 'true' }])
      expect((await api.request('PATCH', '/api/todos/1', body)).status).toBe(
        400,
      );
    expect((await api.request('GET', '/api/todos/1')).data).toEqual(original);
    expect((await api.request('GET', '/api/todos?status=bad')).status).toBe(
      400,
    );
    expect((await api.request('GET', '/api/todos/zero')).status).toBe(400);
    expect((await api.request('GET', '/api/todos/9999')).status).toBe(404);
  });
});

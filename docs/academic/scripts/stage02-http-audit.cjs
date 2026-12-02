// Diagnóstico reproduzível da Etapa 02; não é a suíte formal de aceitação.
// Executar na raiz, após build: node docs/academic/scripts/stage02-http-audit.cjs <saida.json>
const assert = require('node:assert/strict');
const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');

async function main() {
  const root = path.resolve(__dirname, '../../..');
  const listener = net.createServer();
  await new Promise((resolve, reject) => {
    listener.once('error', reject);
    listener.listen(0, '127.0.0.1', resolve);
  });
  const port = listener.address().port;
  await new Promise((resolve) => listener.close(resolve));
  const started = performance.now();
  const child = spawn(process.execPath, ['dist/apps/api/main.cjs'], {
    cwd: root,
    env: { ...process.env, PORT: String(port), NODE_ENV: 'production' },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let logs = '';
  let spawnError;
  child.on('error', (error) => {
    spawnError = error;
  });
  child.stdout.on('data', (chunk) => {
    logs = (logs + chunk).slice(-20000);
  });
  child.stderr.on('data', (chunk) => {
    logs = (logs + chunk).slice(-20000);
  });
  const scenarios = [];
  let fatalError;
  let portReleased = false;

  async function request(
    scenario,
    method,
    endpoint,
    input,
    expectedStatus,
    expectedResult,
    verify = () => {},
  ) {
    const tick = performance.now();
    let body;
    const result = {
      scenario,
      method,
      endpoint,
      input: input ?? null,
      expectedStatus,
      expectedResult,
    };
    try {
      const response = await fetch(`http://127.0.0.1:${port}${endpoint}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: input === undefined ? undefined : JSON.stringify(input),
        signal: AbortSignal.timeout(10000),
      });
      const text = await response.text();
      body = text ? JSON.parse(text) : null;
      result.observedStatus = response.status;
      result.observedResult = body;
      assert.equal(response.status, expectedStatus);
      if (expectedStatus >= 400) {
        assert.equal(body.statusCode, expectedStatus);
        assert.equal(typeof body.message, 'string');
        assert.ok(body.message.length > 0);
      }
      verify(body);
      result.passed = true;
    } catch (error) {
      result.passed = false;
      result.error = error.message;
    }
    result.durationMs = Math.round((performance.now() - tick) * 100) / 100;
    scenarios.push(result);
    return body;
  }

  try {
    let ready = false;
    for (let retry = 0; retry < 100; retry++) {
      if (spawnError) throw spawnError;
      if (child.exitCode !== null)
        throw new Error(`API exited during startup: ${logs}`);
      try {
        const response = await fetch(`http://127.0.0.1:${port}/api/health`, {
          signal: AbortSignal.timeout(300),
        });
        if (response.ok) {
          await response.arrayBuffer();
          ready = true;
          break;
        }
      } catch {
        /* Wait only for this process to become ready. */
      }
      await delay(100);
    }
    if (!ready) throw new Error(`API startup timeout: ${logs}`);
    await request(
      '01 - Principal',
      'GET',
      '/api',
      undefined,
      200,
      { message: 'Hello API' },
      (body) => assert.deepEqual(body, { message: 'Hello API' }),
    );
    await request(
      '02 - Health',
      'GET',
      '/api/health',
      undefined,
      200,
      'status ok, ISO timestamp, nonnegative uptime',
      (body) => {
        assert.equal(body.status, 'ok');
        assert.ok(Number.isFinite(Date.parse(body.timestamp)));
        assert.ok(body.uptime >= 0);
      },
    );
    const initial = await request(
      '03 - Listagem original',
      'GET',
      '/api/todos',
      undefined,
      200,
      'two initial pending tasks',
      (body) => {
        assert.equal(body.total, 2);
        assert.equal(body.data.length, 2);
        assert.ok(body.data.every((todo) => todo.completed === false));
      },
    );
    const created = await request(
      '04 - Criacao com trim',
      'POST',
      '/api/todos',
      { title: '  Audit Functional Task  ' },
      201,
      'id 3, trimmed title, pending, ISO createdAt',
      (body) => {
        assert.equal(body.id, 3);
        assert.equal(body.title, 'Audit Functional Task');
        assert.equal(body.completed, false);
        assert.ok(Number.isFinite(Date.parse(body.createdAt)));
      },
    );
    await request(
      '05 - Consulta individual',
      'GET',
      `/api/todos/${created.id}`,
      undefined,
      200,
      created,
      (body) => assert.deepEqual(body, created),
    );
    await request(
      '06 - Atualizacao original',
      'PATCH',
      `/api/todos/${created.id}`,
      { title: '  Audit Updated Task  ' },
      200,
      'trimmed new title, original id and date',
      (body) =>
        assert.deepEqual(body, { ...created, title: 'Audit Updated Task' }),
    );
    await request(
      '07 - Exclusao',
      'DELETE',
      `/api/todos/${created.id}`,
      undefined,
      204,
      null,
      (body) => assert.equal(body, null),
    );
    await request(
      '08 - Consulta apos exclusao',
      'GET',
      `/api/todos/${created.id}`,
      undefined,
      404,
      'Not Found',
    );
    await request(
      '09 - Consulta inexistente',
      'GET',
      '/api/todos/999999',
      undefined,
      404,
      'Not Found',
    );
    const originalStatistics = {
      total: 2,
      completed: 0,
      pending: 2,
      completionPercentage: 0,
    };
    await request(
      '17 - Estatisticas iniciais e rota estatica',
      'GET',
      '/api/todos/statistics',
      undefined,
      200,
      originalStatistics,
      (body) => assert.deepEqual(body, originalStatistics),
    );
    const alpha = await request(
      'Preparacao - Alpha',
      'POST',
      '/api/todos',
      { title: 'Review Alpha Work' },
      201,
      'new pending task',
      (body) => {
        assert.equal(body.title, 'Review Alpha Work');
        assert.equal(body.completed, false);
      },
    );
    await request(
      '18 - Estatisticas apos criacao',
      'GET',
      '/api/todos/statistics',
      undefined,
      200,
      { total: 3, completed: 0, pending: 3, completionPercentage: 0 },
      (body) =>
        assert.deepEqual(body, {
          total: 3,
          completed: 0,
          pending: 3,
          completionPercentage: 0,
        }),
    );
    const beta = await request(
      'Preparacao - Beta',
      'POST',
      '/api/todos',
      { title: 'Review Beta Work' },
      201,
      'new pending task',
    );
    await request(
      'Preparacao - Beta concluida',
      'PATCH',
      `/api/todos/${beta.id}/complete`,
      undefined,
      200,
      { ...beta, completed: true },
      (body) => assert.deepEqual(body, { ...beta, completed: true }),
    );
    for (const [label, q] of [
      ['10 - Busca completa', alpha.title],
      ['11 - Busca parcial', 'Alpha'],
      ['12 - Busca case-insensitive e espacos', '  REVIEW   alpha  '],
    ]) {
      await request(
        label,
        'GET',
        `/api/todos/search?q=${encodeURIComponent(q)}`,
        undefined,
        200,
        { data: [alpha], total: 1 },
        (body) => assert.deepEqual(body, { data: [alpha], total: 1 }),
      );
    }
    await request(
      '13 - Busca sem correspondencia',
      'GET',
      '/api/todos/search?q=missing-xyz',
      undefined,
      200,
      { data: [], total: 0 },
      (body) => assert.deepEqual(body, { data: [], total: 0 }),
    );
    await request(
      '14 - Filtro pending',
      'GET',
      '/api/todos?status=pending',
      undefined,
      200,
      'three pending tasks',
      (body) => {
        assert.equal(body.total, 3);
        assert.ok(body.data.every((todo) => todo.completed === false));
      },
    );
    await request(
      '15 - Filtro completed',
      'GET',
      '/api/todos?status=completed',
      undefined,
      200,
      'only Beta completed',
      (body) =>
        assert.deepEqual(body, {
          data: [{ ...beta, completed: true }],
          total: 1,
        }),
    );
    await request(
      '16 - Busca com filtro em search',
      'GET',
      '/api/todos/search?q=Review&status=completed',
      undefined,
      200,
      'only Beta completed',
      (body) =>
        assert.deepEqual(body, {
          data: [{ ...beta, completed: true }],
          total: 1,
        }),
    );
    await request(
      'Extra - Busca com filtro na listagem',
      'GET',
      '/api/todos?q=Alpha&status=pending',
      undefined,
      200,
      { data: [alpha], total: 1 },
      (body) => assert.deepEqual(body, { data: [alpha], total: 1 }),
    );
    await request(
      'Extra - Busca vazia',
      'GET',
      '/api/todos/search?q=%20%20',
      undefined,
      200,
      'four tasks',
      (body) => assert.equal(body.total, 4),
    );
    const completed = { ...alpha, completed: true };
    await request(
      '19 - Conclusao',
      'PATCH',
      `/api/todos/${alpha.id}/complete`,
      undefined,
      200,
      completed,
      (body) => assert.deepEqual(body, completed),
    );
    await request(
      '20 - Conclusao repetida',
      'PATCH',
      `/api/todos/${alpha.id}/complete`,
      undefined,
      200,
      completed,
      (body) => assert.deepEqual(body, completed),
    );
    await request(
      'Extra - Estatisticas com duas concluidas',
      'GET',
      '/api/todos/statistics',
      undefined,
      200,
      'total 4, completed 2, pending 2, 50%',
      (body) =>
        assert.deepEqual(body, {
          total: 4,
          completed: 2,
          pending: 2,
          completionPercentage: 50,
        }),
    );
    await request(
      '21 - Reabertura',
      'PATCH',
      `/api/todos/${alpha.id}/reopen`,
      undefined,
      200,
      alpha,
      (body) => assert.deepEqual(body, alpha),
    );
    await request(
      '22 - Reabertura repetida',
      'PATCH',
      `/api/todos/${alpha.id}/reopen`,
      undefined,
      200,
      alpha,
      (body) => assert.deepEqual(body, alpha),
    );
    await request(
      '23 - Estatisticas apos mudancas de estado',
      'GET',
      '/api/todos/statistics',
      undefined,
      200,
      'total 4, completed 1, pending 3, 25%',
      (body) =>
        assert.deepEqual(body, {
          total: 4,
          completed: 1,
          pending: 3,
          completionPercentage: 25,
        }),
    );
    await request(
      '24 - Conclusao inexistente',
      'PATCH',
      '/api/todos/999999/complete',
      undefined,
      404,
      'Not Found',
    );
    await request(
      '25 - Reabertura inexistente',
      'PATCH',
      '/api/todos/999999/reopen',
      undefined,
      404,
      'Not Found',
    );
    for (const [label, input] of [
      ['26 - Criacao sem titulo', {}],
      ['27 - Titulo vazio', { title: '' }],
      ['28 - Titulo somente espacos', { title: '  ' }],
      ['29 - Titulo incorreto', { title: 123 }],
      ['Extra - Corpo array', []],
      ['Extra - Corpo nulo', null],
      ['Extra - Titulo longo', { title: 'a'.repeat(201) }],
      ['Extra - Campo extra na criacao', { title: 'Valid', id: 50 }],
    ])
      await request(
        label,
        'POST',
        '/api/todos',
        input,
        400,
        'Bad Request, no task created',
      );
    await request(
      '30 - Completed incorreto',
      'PATCH',
      `/api/todos/${alpha.id}`,
      { completed: 'true' },
      400,
      'Bad Request',
    );
    await request(
      '31 - Atualizacao vazia',
      'PATCH',
      `/api/todos/${alpha.id}`,
      {},
      400,
      'Bad Request',
    );
    await request(
      '32 - Campo imutavel',
      'PATCH',
      `/api/todos/${alpha.id}`,
      { id: 10 },
      400,
      'Bad Request',
    );
    await request(
      'Extra - Data imutavel',
      'PATCH',
      `/api/todos/${alpha.id}`,
      { createdAt: 'changed' },
      400,
      'Bad Request',
    );
    await request(
      'Extra - Atualizacao parcialmente valida',
      'PATCH',
      `/api/todos/${alpha.id}`,
      { title: 'Should not change', completed: 'false' },
      400,
      'Bad Request, atomic rejection',
    );
    await request(
      '33 - ID invalido',
      'GET',
      '/api/todos/not-an-integer',
      undefined,
      400,
      'Bad Request',
    );
    for (const id of ['0', '-1', '1.5', '9007199254740992'])
      await request(
        `Extra - ID ${id}`,
        'GET',
        `/api/todos/${id}`,
        undefined,
        400,
        'Bad Request',
      );
    await request(
      '34 - Status invalido',
      'GET',
      '/api/todos?status=done',
      undefined,
      400,
      'Bad Request',
    );
    await request(
      'Extra - Parametro repetido',
      'GET',
      '/api/todos/search?q=Alpha&q=Beta',
      undefined,
      400,
      'Bad Request',
    );
    await request(
      'Extra - Parametro desconhecido',
      'GET',
      '/api/todos?other=value',
      undefined,
      400,
      'Bad Request',
    );
    await request(
      '35 - Integridade apos atualizacao invalida',
      'GET',
      `/api/todos/${alpha.id}`,
      undefined,
      200,
      alpha,
      (body) => assert.deepEqual(body, alpha),
    );
    const finalList = await request(
      'Extra - Integridade da colecao',
      'GET',
      '/api/todos',
      undefined,
      200,
      'four unique IDs; rejected creations had no effect',
      (body) => {
        assert.equal(body.total, 4);
        assert.equal(new Set(body.data.map((todo) => todo.id)).size, 4);
        assert.deepEqual(
          body.data.find((todo) => todo.id === initial.data[0].id),
          initial.data[0],
        );
      },
    );
    for (const todo of finalList.data)
      await request(
        'Limpeza - Exclusao',
        'DELETE',
        `/api/todos/${todo.id}`,
        undefined,
        204,
        null,
        (body) => assert.equal(body, null),
      );
    await request(
      'Extra - Estatisticas sem tarefas',
      'GET',
      '/api/todos/statistics',
      undefined,
      200,
      'all counts and percentage zero',
      (body) =>
        assert.deepEqual(body, {
          total: 0,
          completed: 0,
          pending: 0,
          completionPercentage: 0,
        }),
    );
  } catch (error) {
    fatalError = error.message;
  } finally {
    const exited = new Promise((resolve) => {
      if (child.exitCode !== null || child.signalCode !== null) resolve();
      else child.once('exit', resolve);
    });
    child.kill();
    await Promise.race([exited, delay(5000)]);
    if (child.exitCode === null && child.signalCode === null) {
      child.kill('SIGKILL');
      await exited;
    }
    portReleased = await new Promise((resolve) => {
      const probe = net.connect({ host: '127.0.0.1', port });
      probe.once('connect', () => {
        probe.destroy();
        resolve(false);
      });
      probe.once('error', () => resolve(true));
    });
  }
  const summary = {
    stage: '02',
    port,
    processStopped: child.exitCode !== null || child.signalCode !== null,
    portReleased,
    durationSeconds: Math.round((performance.now() - started) / 10) / 100,
    total: scenarios.length,
    passed: scenarios.filter((scenario) => scenario.passed).length,
    failed: scenarios.filter((scenario) => !scenario.passed).length,
    fatalError: fatalError ?? null,
    scenarios,
  };
  if (process.argv[2])
    fs.writeFileSync(
      path.resolve(process.argv[2]),
      JSON.stringify(summary, null, 2) + '\n',
    );
  console.log(JSON.stringify({ ...summary, scenarios: undefined }, null, 2));
  if (fatalError || summary.failed || !summary.processStopped || !portReleased)
    process.exitCode = 1;
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

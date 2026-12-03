import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TodoValidationService } from './todo-validation.service';
import { TodoQueryService } from './todo-query.service';
import { TodoStatisticsService } from './todo-statistics.service';
import { TodoStateService } from './todo-state.service';
import { TodosService } from './todos.service';
import type { TodoSearchParams, TodoStatus } from '@nestjs-template/types';
describe('isolated validation', () => {
  const service = new TodoValidationService();
  it.each([
    {},
    null,
    [],
    { title: '' },
    { title: ' ' },
    { title: 1 },
    { title: null },
    { title: 'a'.repeat(201) },
    { title: 'ok', id: 1 },
    new Date(),
  ])('rejects invalid creation %j', (body) =>
    expect(() => service.validateCreate(body)).toThrow(BadRequestException),
  );
  it('normalizes without mutation and accepts boundary', () => {
    const input = { title: ' x ' };
    expect(service.validateCreate(input)).toEqual({ title: 'x' });
    expect(input.title).toBe(' x ');
    expect(
      service.validateCreate({ title: 'a'.repeat(200) }).title,
    ).toHaveLength(200);
  });
  it.each([
    {},
    null,
    [],
    { id: 1 },
    { createdAt: 'x' },
    { completed: 'true' },
    { completed: 'false' },
    { completed: 1 },
    { title: 1 },
    { title: ' ' },
    { title: 'a'.repeat(201) },
  ])('rejects invalid updates %j', (body) =>
    expect(() => service.validateUpdate(body)).toThrow(BadRequestException),
  );
  it.each([true, false])('accepts boolean %s', (completed) =>
    expect(service.validateUpdate({ completed })).toEqual({ completed }),
  );
  it('normalizes update without mutation', () => {
    const input = { title: ' x ' };
    expect(service.validateUpdate(input)).toEqual({ title: 'x' });
    expect(input.title).toBe(' x ');
  });
});
describe('isolated consumers', () => {
  const data = [
    { id: 1, title: 'Alpha  Work', completed: false, createdAt: '2026-01-01' },
    { id: 2, title: 'Beta', completed: true, createdAt: '2026-01-01' },
  ];
  let source: TodosService;
  let findAll: jest.Mock;
  let update: jest.Mock;
  beforeEach(() => {
    findAll = jest.fn(() => ({
      data: data.map((x) => ({ ...x })),
      total: data.length,
    }));
    update = jest.fn();
    source = { findAll, update } as unknown as TodosService;
  });
  it.each(['Alpha', 'ALPHA', ' alpha   work '])('searches %s', (q) =>
    expect(
      new TodoQueryService(source).search({ q }).data.map((x) => x.id),
    ).toEqual([1]),
  );
  it('handles empty, absent and unmatched queries', () => {
    const q = new TodoQueryService(source);
    expect(q.search().total).toBe(2);
    expect(q.search({ q: ' ' }).total).toBe(2);
    expect(q.search({ q: 'missing' }).total).toBe(0);
  });
  it('filters and combines without mutation', () => {
    const q = new TodoQueryService(source);
    expect(q.filterByStatus('pending').total).toBe(1);
    expect(q.search({ q: 'Beta', status: 'completed' }).total).toBe(1);
    expect(q.search({ q: 'Alpha', status: 'completed' }).total).toBe(0);
    expect(data[0].title).toBe('Alpha  Work');
  });
  it.each([{ q: 1 }, { other: 1 }, { status: ['pending'] }, null, []])(
    'rejects invalid query %j',
    (params) =>
      expect(() =>
        new TodoQueryService(source).search(
          params as unknown as TodoSearchParams,
        ),
      ).toThrow(BadRequestException),
  );
  it('rejects status', () =>
    expect(() =>
      new TodoQueryService(source).filterByStatus('bad' as TodoStatus),
    ).toThrow(BadRequestException));
  it.each([
    [[], 0, 0],
    [data, 1, 50],
    [data.map((x) => ({ ...x, completed: true })), 2, 100],
    [data.map((x) => ({ ...x, completed: false })), 0, 0],
    [[...data, { ...data[0], id: 3 }], 1, 33.33],
  ])('calculates distribution %j', (items, completed, percentage) => {
    findAll.mockReturnValue({ data: items, total: items.length });
    expect(new TodoStatisticsService(source).getStatistics()).toEqual({
      total: items.length,
      completed,
      pending: items.length - completed,
      completionPercentage: percentage,
    });
  });
  it.each([true, false])('delegates state %s', (completed) => {
    update.mockReturnValue({ ...data[0], completed });
    const s = new TodoStateService(source);
    expect(completed ? s.complete(1) : s.reopen(1)).toEqual({
      ...data[0],
      completed,
    });
    expect(update).toHaveBeenCalledWith(1, { completed });
  });
  it('propagates state errors', () => {
    update.mockImplementation(() => {
      throw new NotFoundException();
    });
    expect(() => new TodoStateService(source).complete(9)).toThrow(
      NotFoundException,
    );
  });
});
describe('isolated storage', () => {
  let validation: TodoValidationService;
  let store: TodosService;
  beforeEach(() => {
    validation = {
      validateCreate: jest.fn(() => ({ title: 'Valid' })),
      validateUpdate: jest.fn(() => ({ title: 'Updated' })),
    } as unknown as TodoValidationService;
    store = new TodosService(validation);
  });
  it('supports CRUD with controlled validation', () => {
    expect(store.findAll().total).toBe(2);
    const a = store.create({});
    expect(store.findOne(a.id)).toEqual(a);
    expect(store.update(a.id, {})).toEqual({ ...a, title: 'Updated' });
    store.remove(a.id);
    expect(() => store.findOne(a.id)).toThrow(NotFoundException);
  });
  it('does not consume ID or mutate state after validation failure', () => {
    jest.spyOn(validation, 'validateCreate').mockImplementationOnce(() => {
      throw new BadRequestException();
    });
    expect(() => store.create({})).toThrow();
    expect(store.create({}).id).toBe(3);
    const before = store.findOne(1);
    jest.spyOn(validation, 'validateUpdate').mockImplementationOnce(() => {
      throw new BadRequestException();
    });
    expect(() => store.update(1, {})).toThrow();
    expect(store.findOne(1)).toEqual(before);
  });
  it('returns defensive copies', () => {
    const a = store.create({});
    a.title = 'outside';
    const b = store.findOne(a.id);
    b.title = 'outside';
    const list = store.findAll();
    list.data[0].title = 'outside';
    list.data.length = 0;
    expect(store.findOne(a.id).title).toBe('Valid');
    expect(store.findAll().total).toBe(3);
  });
  it.each([0, -1, 1.5, NaN, Infinity])('rejects invalid ID %s', (id) =>
    expect(() => store.findOne(id)).toThrow(BadRequestException),
  );
});

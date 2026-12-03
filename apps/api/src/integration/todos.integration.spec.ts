import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../app/app.module';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { TodoSearchParams, TodoStatus } from '@nestjs-template/types';
import { TodoQueryService } from '../app/todo-query.service';
import { TodoStateService } from '../app/todo-state.service';
import { TodoStatisticsService } from '../app/todo-statistics.service';
import { TodoValidationService } from '../app/todo-validation.service';
import { TodosService } from '../app/todos.service';

describe('Task management regression', () => {
  let validation: TodoValidationService;
  let todos: TodosService;
  let queries: TodoQueryService;
  let statistics: TodoStatisticsService;
  let state: TodoStateService;

  let module: TestingModule;
  beforeEach(async () => {
    module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    validation = module.get(TodoValidationService);
    todos = module.get(TodosService);
    queries = module.get(TodoQueryService);
    statistics = module.get(TodoStatisticsService);
    state = module.get(TodoStateService);
  });
  afterEach(async () => {
    await module.close();
  });

  describe('Validation', () => {
    it('normalizes a valid creation without mutating its input', () => {
      const input = { title: '  Review task  ' };
      expect(validation.validateCreate(input)).toEqual({
        title: 'Review task',
      });
      expect(input.title).toBe('  Review task  ');
    });

    it.each([
      ['missing title', {}],
      ['empty title', { title: '' }],
      ['whitespace title', { title: ' \n\t ' }],
      ['numeric title', { title: 123 }],
      ['null title', { title: null }],
      ['long title', { title: 'a'.repeat(201) }],
      ['unknown field', { title: 'Valid', other: 1 }],
      ['immutable field', { title: 'Valid', id: 7 }],
      ['array', []],
      ['null body', null],
      ['string body', 'task'],
      ['undefined body', undefined],
      ['non-JSON object', new Date()],
    ])('rejects creation: %s', (_name, input) => {
      expect(() => todos.create(input)).toThrow(BadRequestException);
      expect(todos.findAll().total).toBe(2);
    });

    it('accepts the title length boundary after trimming', () => {
      expect(
        todos.create({ title: ` ${'a'.repeat(200)} ` }).title,
      ).toHaveLength(200);
    });

    it.each([
      ['string true', { completed: 'true' }],
      ['string false', { completed: 'false' }],
      ['numeric completed', { completed: 1 }],
      ['null completed', { completed: null }],
      ['empty update', {}],
      ['unknown field', { other: true }],
      ['immutable id', { id: 4 }],
      ['immutable date', { createdAt: 'new date' }],
      ['empty title', { title: '' }],
      ['whitespace title', { title: '  ' }],
      ['numeric title', { title: 1 }],
      ['long title', { title: 'a'.repeat(201) }],
      ['array body', []],
      ['null body', null],
      ['non-JSON object', new Date()],
      ['partially valid body', { title: 'Changed', completed: 'true' }],
      ['valid and immutable fields', { title: 'Changed', id: 8 }],
    ])('rejects update atomically: %s', (_name, input) => {
      const before = todos.findOne(1);
      expect(() => todos.update(1, input)).toThrow(BadRequestException);
      expect(todos.findOne(1)).toEqual(before);
    });

    it('accepts real booleans and normalizes an updated title', () => {
      expect(
        todos.update(1, { title: '  Updated  ', completed: true }),
      ).toMatchObject({ title: 'Updated', completed: true });
      expect(todos.update(1, { completed: false }).completed).toBe(false);
    });
  });

  describe('Queries', () => {
    it.each(['something great', 'SOMETHING GREAT', '  something   GREAT  '])(
      'finds a partial title with normalized spaces and case: %s',
      (q) => {
        expect(queries.search({ q })).toMatchObject({
          total: 1,
          data: [{ id: 1 }],
        });
      },
    );

    it.each([undefined, '', '  '])(
      'returns all tasks for an empty query: %s',
      (q) => {
        expect(queries.search({ q })).toEqual(todos.findAll());
      },
    );

    it('returns an empty list without matches', () => {
      expect(queries.search({ q: 'No matching task' })).toEqual({
        data: [],
        total: 0,
      });
    });

    it('filters both statuses and combines search with status', () => {
      state.complete(1);
      expect(
        queries.filterByStatus('completed').data.map((todo) => todo.id),
      ).toEqual([1]);
      expect(
        queries.filterByStatus('pending').data.map((todo) => todo.id),
      ).toEqual([2]);
      expect(queries.search({ q: 'Nx', status: 'completed' }).total).toBe(1);
      expect(queries.search({ q: 'Cloud', status: 'completed' }).total).toBe(0);
    });

    it('rejects an invalid status', () => {
      expect(() => queries.filterByStatus('done' as TodoStatus)).toThrow(
        BadRequestException,
      );
    });

    it.each([
      { q: ['Nx', 'Cloud'] },
      { q: 4 },
      { status: ['pending', 'completed'] },
      { unknown: 'value' },
    ])('rejects invalid query parameters: %j', (params) => {
      expect(() =>
        queries.search(params as unknown as TodoSearchParams),
      ).toThrow(BadRequestException);
    });

    it('does not expose or mutate internal data', () => {
      const before = todos.findAll();
      const result = queries.search({ q: 'Nx' });
      result.data[0].title = 'External mutation';
      result.data.pop();
      expect(todos.findAll()).toEqual(before);
    });
  });

  describe('Statistics', () => {
    it('reports the initial counts', () => {
      expect(statistics.getStatistics()).toEqual({
        total: 2,
        pending: 2,
        completed: 0,
        completionPercentage: 0,
      });
    });

    it('derives current counts after creation, completion, reopening and removal', () => {
      const added = todos.create({ title: 'New task' });
      state.complete(added.id);
      expect(statistics.getStatistics()).toEqual({
        total: 3,
        pending: 2,
        completed: 1,
        completionPercentage: 33.33,
      });
      expect(statistics.countPending()).toBe(2);
      expect(statistics.countCompleted()).toBe(1);
      state.reopen(added.id);
      expect(statistics.getStatistics().completionPercentage).toBe(0);
      todos.remove(added.id);
      expect(statistics.getStatistics().total).toBe(2);
    });

    it('returns zero completion for an empty collection', () => {
      todos.findAll().data.forEach((todo) => todos.remove(todo.id));
      expect(statistics.getStatistics()).toEqual({
        total: 0,
        pending: 0,
        completed: 0,
        completionPercentage: 0,
      });
    });
  });

  describe('State and storage integrity', () => {
    it('completes idempotently while preserving identity, title and creation date', () => {
      const before = todos.findOne(1);
      const first = state.complete(1);
      expect(first).toEqual({ ...before, completed: true });
      expect(state.complete(1)).toEqual(first);
    });

    it('reopens idempotently while preserving other fields', () => {
      state.complete(1);
      const before = todos.findOne(1);
      const first = state.reopen(1);
      expect(first).toEqual({ ...before, completed: false });
      expect(state.reopen(1)).toEqual(first);
    });

    it('returns not found for operations on a missing task', () => {
      expect(() => todos.findOne(999999)).toThrow(NotFoundException);
      expect(() => state.complete(999999)).toThrow(NotFoundException);
      expect(() => state.reopen(999999)).toThrow(NotFoundException);
      expect(() => todos.update(999999, { completed: true })).toThrow(
        NotFoundException,
      );
      expect(() => todos.remove(999999)).toThrow(NotFoundException);
    });

    it.each([0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
      'rejects an invalid direct-service ID: %s',
      (id) => {
        expect(() => todos.findOne(id)).toThrow(BadRequestException);
        expect(() => state.complete(id)).toThrow(BadRequestException);
        expect(() => todos.remove(id)).toThrow(BadRequestException);
      },
    );

    it('keeps IDs unique without consuming IDs on failed creations', () => {
      expect(() => todos.create({})).toThrow(BadRequestException);
      const first = todos.create({ title: 'First' });
      todos.remove(first.id);
      const second = todos.create({ title: 'Second' });
      expect(first.id).toBe(3);
      expect(second.id).toBe(4);
    });

    it('returns defensive copies for CRUD and list results', () => {
      const created = todos.create({ title: 'Original' });
      const expected = { ...created };
      created.title = 'Changed externally';
      const found = todos.findOne(created.id);
      found.completed = true;
      const listed = todos.findAll();
      listed.data.find((todo) => todo.id === created.id).title =
        'Another mutation';
      listed.data.length = 0;
      expect(todos.findOne(created.id)).toEqual(expected);
      const updated = todos.update(created.id, { title: 'Updated' });
      updated.title = 'Outside';
      expect(todos.findOne(created.id)).toEqual({
        ...expected,
        title: 'Updated',
      });
    });
  });
});

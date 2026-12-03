import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';
import { TodoQueryService } from './todo-query.service';
import { TodoStateService } from './todo-state.service';
import { TodoStatisticsService } from './todo-statistics.service';
it('delegates every task operation without changing the response', () => {
  const todo = {
    id: 3,
    title: 'Task',
    completed: false,
    createdAt: '2026-01-01',
  };
  const storage = {
    findOne: jest.fn(() => todo),
    create: jest.fn(() => todo),
    update: jest.fn(() => todo),
    remove: jest.fn(),
  };
  const query = { search: jest.fn(() => ({ data: [todo], total: 1 })) };
  const state = { complete: jest.fn(() => todo), reopen: jest.fn(() => todo) };
  const statistics = {
    getStatistics: jest.fn(() => ({
      total: 1,
      pending: 1,
      completed: 0,
      completionPercentage: 0,
    })),
  };
  const c = new TodosController(
    storage as unknown as TodosService,
    query as unknown as TodoQueryService,
    statistics as unknown as TodoStatisticsService,
    state as unknown as TodoStateService,
  );
  expect(c.findAll().total).toBe(1);
  expect(c.search({ q: 'Task' }).data).toEqual([todo]);
  expect(query.search).toHaveBeenLastCalledWith({ q: 'Task' });
  expect(c.getStatistics().total).toBe(1);
  expect(c.findOne(3)).toBe(todo);
  expect(storage.findOne).toHaveBeenCalledWith(3);
  expect(c.create({ title: 'Task' })).toBe(todo);
  expect(storage.create).toHaveBeenCalledWith({ title: 'Task' });
  expect(c.update(3, { completed: true })).toBe(todo);
  expect(storage.update).toHaveBeenCalledWith(3, { completed: true });
  expect(c.complete(3)).toBe(todo);
  expect(state.complete).toHaveBeenCalledWith(3);
  expect(c.reopen(3)).toBe(todo);
  expect(state.reopen).toHaveBeenCalledWith(3);
  c.remove(3);
  expect(storage.remove).toHaveBeenCalledWith(3);
});

import { Injectable } from '@nestjs/common';
import type { Todo, TodoStatistics } from '@nestjs-template/types';
import { TodosService } from './todos.service';

@Injectable()
export class TodoStatisticsService {
  constructor(private readonly todos: TodosService) {}

  getStatistics(): TodoStatistics {
    const snapshot = this.todos.findAll().data;
    const total = snapshot.length;
    const completed = this.countCompleted(snapshot);
    return {
      total,
      completed,
      pending: this.countPending(snapshot),
      completionPercentage:
        total === 0 ? 0 : Math.round((completed / total) * 10000) / 100,
    };
  }

  countPending(todos: readonly Todo[] = this.todos.findAll().data): number {
    return todos.filter((todo) => !todo.completed).length;
  }

  countCompleted(todos: readonly Todo[] = this.todos.findAll().data): number {
    return todos.filter((todo) => todo.completed).length;
  }
}

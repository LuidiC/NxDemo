import { BadRequestException, Injectable } from '@nestjs/common';
import type {
  TodoListResponse,
  TodoSearchParams,
  TodoStatus,
} from '@nestjs-template/types';
import { TodosService } from './todos.service';

@Injectable()
export class TodoQueryService {
  constructor(private readonly todos: TodosService) {}

  search(params: TodoSearchParams = {}): TodoListResponse {
    if (
      params === null ||
      typeof params !== 'object' ||
      Array.isArray(params) ||
      Object.keys(params).some((key) => key !== 'q' && key !== 'status') ||
      (params.q !== undefined && typeof params.q !== 'string')
    ) {
      throw new BadRequestException(
        'Query accepts only a single q string and status',
      );
    }
    const q = (params.q ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
    const filtered = this.filterByStatus(params.status);
    const data = filtered.data.filter((todo) =>
      todo.title.replace(/\s+/g, ' ').toLowerCase().includes(q),
    );
    return { data, total: data.length };
  }

  filterByStatus(status?: TodoStatus): TodoListResponse {
    if (
      status !== undefined &&
      status !== 'pending' &&
      status !== 'completed'
    ) {
      throw new BadRequestException('status must be pending or completed');
    }
    const snapshot = this.todos.findAll();
    if (status === undefined) return snapshot;
    const data = snapshot.data.filter(
      (todo) => todo.completed === (status === 'completed'),
    );
    return { data, total: data.length };
  }
}

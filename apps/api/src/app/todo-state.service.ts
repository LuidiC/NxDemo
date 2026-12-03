import { Injectable } from '@nestjs/common';
import type { Todo } from '@nestjs-template/types';
import { TodosService } from './todos.service';

@Injectable()
export class TodoStateService {
  constructor(private readonly todos: TodosService) {}

  complete(id: number): Todo {
    return this.todos.update(id, { completed: true });
  }

  reopen(id: number): Todo {
    return this.todos.update(id, { completed: false });
  }
}

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Todo, TodoListResponse } from '@nestjs-template/types';
import { TodoValidationService } from './todo-validation.service';

@Injectable()
export class TodosService {
  private todos: Todo[] = [
    {
      id: 1,
      title: 'Build something great with Nx',
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      title: 'Add remote caching with Nx Cloud',
      completed: false,
      createdAt: new Date().toISOString(),
    },
  ];

  private nextId = 3;

  constructor(private readonly validation: TodoValidationService) {}

  findAll(): TodoListResponse {
    return {
      data: this.todos.map((todo) => ({ ...todo })),
      total: this.todos.length,
    };
  }

  findOne(id: number): Todo {
    return { ...this.getTodo(id) };
  }

  create(input: unknown): Todo {
    const dto = this.validation.validateCreate(input);
    const todo: Todo = {
      id: this.nextId++,
      title: dto.title,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    this.todos.push(todo);
    return { ...todo };
  }

  update(id: number, input: unknown): Todo {
    const dto = this.validation.validateUpdate(input);
    const todo = this.getTodo(id);
    Object.assign(todo, dto);
    return { ...todo };
  }

  remove(id: number): void {
    this.getTodo(id);
    this.todos = this.todos.filter((todo) => todo.id !== id);
  }

  private getTodo(id: number): Todo {
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new BadRequestException('id must be a positive safe integer');
    }
    const todo = this.todos.find((item) => item.id === id);
    if (!todo) throw new NotFoundException(`Todo #${id} not found`);
    return todo;
  }
}

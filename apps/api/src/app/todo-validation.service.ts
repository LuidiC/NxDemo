import { BadRequestException, Injectable } from '@nestjs/common';
import type { CreateTodoDto, UpdateTodoDto } from '@nestjs-template/types';

export const MAX_TODO_TITLE_LENGTH = 200;

@Injectable()
export class TodoValidationService {
  validateCreate(input: unknown): CreateTodoDto {
    const body = this.getRecord(input);
    const keys = Object.keys(body);
    if (keys.length !== 1 || keys[0] !== 'title') {
      throw new BadRequestException(
        'Only title is allowed when creating a todo',
      );
    }
    return { title: this.validateTitle(body.title) };
  }

  validateUpdate(input: unknown): UpdateTodoDto {
    const body = this.getRecord(input);
    const keys = Object.keys(body);
    if (
      keys.length === 0 ||
      keys.some((key) => key !== 'title' && key !== 'completed')
    ) {
      throw new BadRequestException(
        'Update must contain only title or completed',
      );
    }
    const result: UpdateTodoDto = {};
    if (keys.includes('title')) {
      result.title = this.validateTitle(body.title);
    }
    if (keys.includes('completed')) {
      if (typeof body.completed !== 'boolean') {
        throw new BadRequestException('completed must be a boolean');
      }
      result.completed = body.completed;
    }
    return result;
  }

  private getRecord(input: unknown): Record<string, unknown> {
    if (
      input === null ||
      typeof input !== 'object' ||
      Array.isArray(input) ||
      (Object.getPrototypeOf(input) !== Object.prototype &&
        Object.getPrototypeOf(input) !== null)
    ) {
      throw new BadRequestException('Body must be a JSON object');
    }
    return input as Record<string, unknown>;
  }

  private validateTitle(value: unknown): string {
    if (typeof value !== 'string') {
      throw new BadRequestException('title must be a string');
    }
    const title = value.trim();
    if (title.length === 0 || title.length > MAX_TODO_TITLE_LENGTH) {
      throw new BadRequestException(
        `title must contain 1 to ${MAX_TODO_TITLE_LENGTH} characters after trim`,
      );
    }
    return title;
  }
}

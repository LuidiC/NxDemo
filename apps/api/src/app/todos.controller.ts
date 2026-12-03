import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import type {
  Todo,
  TodoListResponse,
  TodoSearchParams,
  TodoStatistics,
} from '@nestjs-template/types';
import { TodosService } from './todos.service';
import { TodoQueryService } from './todo-query.service';
import { TodoStatisticsService } from './todo-statistics.service';
import { TodoStateService } from './todo-state.service';

@Controller('todos')
export class TodosController {
  constructor(
    private readonly todosService: TodosService,
    private readonly queries: TodoQueryService,
    private readonly statistics: TodoStatisticsService,
    private readonly state: TodoStateService,
  ) {}

  @Get()
  findAll(@Query() params: TodoSearchParams = {}): TodoListResponse {
    return this.queries.search(params);
  }

  @Get('search')
  search(@Query() params: TodoSearchParams = {}): TodoListResponse {
    return this.queries.search(params);
  }

  @Get('statistics')
  getStatistics(): TodoStatistics {
    return this.statistics.getStatistics();
  }

  @Patch(':id/complete')
  complete(@Param('id', ParseIntPipe) id: number): Todo {
    return this.state.complete(id);
  }

  @Patch(':id/reopen')
  reopen(@Param('id', ParseIntPipe) id: number): Todo {
    return this.state.reopen(id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Todo {
    return this.todosService.findOne(id);
  }

  @Post()
  create(@Body() dto: unknown): Todo {
    return this.todosService.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: unknown): Todo {
    return this.todosService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.todosService.remove(id);
  }
}

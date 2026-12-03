import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthController } from './health.controller';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';
import { TodoQueryService } from './todo-query.service';
import { TodoStatisticsService } from './todo-statistics.service';
import { TodoValidationService } from './todo-validation.service';
import { TodoStateService } from './todo-state.service';

@Module({
  imports: [],
  controllers: [AppController, HealthController, TodosController],
  providers: [
    AppService,
    TodosService,
    TodoQueryService,
    TodoStatisticsService,
    TodoValidationService,
    TodoStateService,
  ],
})
export class AppModule {}

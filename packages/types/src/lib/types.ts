// Shared DTOs and types used across the API

export interface HealthResponse {
  status: 'ok' | 'error';
  timestamp: string;
  uptime: number;
}

export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface CreateTodoDto {
  title: string;
}

export interface UpdateTodoDto {
  title?: string;
  completed?: boolean;
}

export interface TodoListResponse {
  data: Todo[];
  total: number;
}

export type TodoStatus = 'pending' | 'completed';

export interface TodoFilterParams {
  status?: TodoStatus;
}

export interface TodoSearchParams extends TodoFilterParams {
  q?: string;
}

export interface TodoStatistics {
  total: number;
  completed: number;
  pending: number;
  completionPercentage: number;
}

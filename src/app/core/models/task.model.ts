export interface Task {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  assignedTo: string; // User ID
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  annotations?: string; // JSON string of saved annotations
}

export enum TaskStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  REVIEWED = 'reviewed'
}

export interface TaskProgress {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  notStartedTasks: number;
}

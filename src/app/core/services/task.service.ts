import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { Task, TaskStatus, TaskProgress } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasksSubject: BehaviorSubject<Task[]>;
  public tasks$: Observable<Task[]>;

  // Mock task data
  private mockTasks: Task[] = [
    {
      id: '1',
      title: 'Annotate Street Scene',
      description: 'Label all vehicles, pedestrians, and traffic signs',
      imageUrl: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800',
      assignedTo: '2', // annotator1
      status: TaskStatus.NOT_STARTED,
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15')
    },
    {
      id: '2',
      title: 'Medical Image Analysis',
      description: 'Identify and mark abnormal regions',
      imageUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800',
      assignedTo: '2', // annotator1
      status: TaskStatus.IN_PROGRESS,
      createdAt: new Date('2024-01-14'),
      updatedAt: new Date('2024-01-16')
    },
    {
      id: '3',
      title: 'Product Catalog',
      description: 'Annotate product boundaries and labels',
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
      assignedTo: '2', // annotator1
      status: TaskStatus.COMPLETED,
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-12'),
      completedAt: new Date('2024-01-12')
    },
    {
      id: '4',
      title: 'Aerial View Analysis',
      description: 'Mark buildings, roads, and vegetation',
      imageUrl: 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=800',
      assignedTo: '3', // annotator2
      status: TaskStatus.NOT_STARTED,
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15')
    },
    {
      id: '5',
      title: 'Wildlife Detection',
      description: 'Identify and classify animal species',
      imageUrl: 'https://images.unsplash.com/photo-1564760055775-d63b17a55c44?w=800',
      assignedTo: '3', // annotator2
      status: TaskStatus.IN_PROGRESS,
      createdAt: new Date('2024-01-13'),
      updatedAt: new Date('2024-01-16')
    }
  ];

  constructor() {
    // Load tasks from localStorage or use mock data
    let initialTasks: Task[] = this.mockTasks;
    const storedTasks = localStorage.getItem('tasks');

    if (storedTasks) {
      try {
        const parsed = JSON.parse(storedTasks);
        // Deserialize dates from strings
        initialTasks = this.deserializeTasks(parsed);
      } catch (error) {
        console.error('Failed to parse stored tasks. Using mock data.', error);
        localStorage.removeItem('tasks');
        initialTasks = this.mockTasks;
      }
    }

    this.tasksSubject = new BehaviorSubject<Task[]>(initialTasks);
    this.tasks$ = this.tasksSubject.asObservable();
  }

  // Deserialize date strings back to Date objects
  private deserializeTasks(tasks: Task[]): Task[] {
    return tasks.map(task => ({
      ...task,
      createdAt: new Date(task.createdAt),
      updatedAt: new Date(task.updatedAt),
      completedAt: task.completedAt ? new Date(task.completedAt) : undefined
    }));
  }

  // Get all tasks
  getTasks(): Observable<Task[]> {
    return this.tasks$.pipe(delay(300));
  }

  // Get tasks for a specific user
  getTasksByUser(userId: string): Observable<Task[]> {
    return this.tasks$.pipe(
      map(tasks => tasks.filter(task => task.assignedTo === userId)),
      delay(300)
    );
  }

  // Get a single task by ID
  getTaskById(taskId: string): Observable<Task | undefined> {
    return this.tasks$.pipe(
      map(tasks => tasks.find(task => task.id === taskId)),
      delay(300)
    );
  }

  // Get task progress for a user
  getTaskProgress(userId: string): Observable<TaskProgress> {
    return this.tasks$.pipe(
      map(tasks => {
        const userTasks = tasks.filter(task => task.assignedTo === userId);
        return {
          totalTasks: userTasks.length,
          completedTasks: userTasks.filter(t => t.status === TaskStatus.COMPLETED).length,
          inProgressTasks: userTasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length,
          notStartedTasks: userTasks.filter(t => t.status === TaskStatus.NOT_STARTED).length
        };
      }),
      delay(300)
    );
  }

  // Update task status
  updateTaskStatus(taskId: string, status: TaskStatus): Observable<Task> {
    const tasks = this.tasksSubject.value;
    const taskIndex = tasks.findIndex(t => t.id === taskId);

    if (taskIndex === -1) {
      throw new Error('Task not found');
    }

    tasks[taskIndex] = {
      ...tasks[taskIndex],
      status,
      updatedAt: new Date(),
      completedAt: status === TaskStatus.COMPLETED ? new Date() : tasks[taskIndex].completedAt
    };

    this.tasksSubject.next(tasks);
    this.saveTasks(tasks);

    return of(tasks[taskIndex]).pipe(delay(300));
  }

  // Save annotations for a task
  saveAnnotations(taskId: string, annotations: string): Observable<Task> {
    const tasks = this.tasksSubject.value;
    const taskIndex = tasks.findIndex(t => t.id === taskId);

    if (taskIndex === -1) {
      throw new Error('Task not found');
    }

    tasks[taskIndex] = {
      ...tasks[taskIndex],
      annotations,
      updatedAt: new Date()
    };

    this.tasksSubject.next(tasks);
    this.saveTasks(tasks);

    return of(tasks[taskIndex]).pipe(delay(300));
  }

  // Create a new task
  createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Observable<Task> {
    const tasks = this.tasksSubject.value;
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    tasks.push(newTask);
    this.tasksSubject.next(tasks);
    this.saveTasks(tasks);

    return of(newTask).pipe(delay(300));
  }

  // Delete a task
  deleteTask(taskId: string): Observable<boolean> {
    const tasks = this.tasksSubject.value;
    const filteredTasks = tasks.filter(t => t.id !== taskId);

    this.tasksSubject.next(filteredTasks);
    this.saveTasks(filteredTasks);

    return of(true).pipe(delay(300));
  }

  // Save tasks to localStorage
  private saveTasks(tasks: Task[]): void {
    try {
      localStorage.setItem('tasks', JSON.stringify(tasks));
    } catch (error) {
      console.error('Failed to save tasks to localStorage', error);
      // QuotaExceededError: localStorage is full
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        console.warn('localStorage quota exceeded. Consider clearing old data.');
      }
    }
  }
}

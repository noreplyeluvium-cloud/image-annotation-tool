import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from '../../core/services/task.service';
import { User } from '../../core/models/user.model';
import { Task, TaskProgress, TaskStatus } from '../../core/models/task.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  tasks: Task[] = [];
  taskProgress: TaskProgress | null = null;
  loading = true;
  private subscriptions: Subscription[] = [];

  TaskStatus = TaskStatus;

  constructor(
    private authService: AuthService,
    private taskService: TaskService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const userSub = this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.loadTasks(user.id);
        this.loadProgress(user.id);
      }
    });
    this.subscriptions.push(userSub);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private loadTasks(userId: string): void {
    this.taskService.getTasksByUser(userId).subscribe({
      next: (tasks) => {
        this.tasks = tasks.sort((a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load tasks:', error);
        this.loading = false;
      }
    });
  }

  private loadProgress(userId: string): void {
    this.taskService.getTaskProgress(userId).subscribe({
      next: (progress) => {
        this.taskProgress = progress;
      },
      error: (error) => {
        console.error('Failed to load progress:', error);
      }
    });
  }

  openTask(taskId: string): void {
    this.router.navigate(['/editor', taskId]);
  }

  getStatusClass(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.NOT_STARTED:
        return 'status-not-started';
      case TaskStatus.IN_PROGRESS:
        return 'status-in-progress';
      case TaskStatus.COMPLETED:
        return 'status-completed';
      case TaskStatus.REVIEWED:
        return 'status-reviewed';
      default:
        return '';
    }
  }

  getStatusLabel(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.NOT_STARTED:
        return 'Not Started';
      case TaskStatus.IN_PROGRESS:
        return 'In Progress';
      case TaskStatus.COMPLETED:
        return 'Completed';
      case TaskStatus.REVIEWED:
        return 'Reviewed';
      default:
        return status;
    }
  }

  getCompletionPercentage(): number {
    if (!this.taskProgress || this.taskProgress.totalTasks === 0) {
      return 0;
    }
    return Math.round((this.taskProgress.completedTasks / this.taskProgress.totalTasks) * 100);
  }

  logout(): void {
    if (confirm('Are you sure you want to logout?')) {
      this.authService.logout();
      this.router.navigate(['/login']);
    }
  }
}

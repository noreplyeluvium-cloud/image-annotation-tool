import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { CanvasEditorComponent } from './canvas-editor.component';
import { TaskService } from '../../core/services/task.service';
import { LayerService } from '../../core/services/layer.service';
import { AnnotationService } from '../../core/services/annotation.service';
import { AuthService } from '../../core/services/auth.service';

describe('CanvasEditorComponent', () => {
  let component: CanvasEditorComponent;
  let fixture: ComponentFixture<CanvasEditorComponent>;

  beforeEach(() => {
    const mockRouter = {
      navigate: jasmine.createSpy('navigate')
    };

    const mockActivatedRoute = {
      snapshot: {
        paramMap: {
          get: jasmine.createSpy('get').and.returnValue('task-1')
        }
      }
    };

    TestBed.configureTestingModule({
      declarations: [CanvasEditorComponent],
      providers: [
        TaskService,
        LayerService,
        AnnotationService,
        AuthService,
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    });
    fixture = TestBed.createComponent(CanvasEditorComponent);
    component = fixture.componentInstance;
    // Don't call detectChanges() to avoid ngAfterViewInit issues with canvas
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

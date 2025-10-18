import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { TaskService } from '../../core/services/task.service';
import { LayerService } from '../../core/services/layer.service';
import { AnnotationService } from '../../core/services/annotation.service';
import { AuthService } from '../../core/services/auth.service';
import { Task, TaskStatus } from '../../core/models/task.model';
import { Layer } from '../../core/models/layer.model';
import { AnnotationType } from '../../core/models/annotation.model';
import * as fabric from 'fabric';

@Component({
  selector: 'app-canvas-editor',
  templateUrl: './canvas-editor.component.html',
  styleUrls: ['./canvas-editor.component.scss']
})
export class CanvasEditorComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('fabricCanvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;

  task: Task | null = null;
  currentTool: AnnotationType = AnnotationType.RECTANGLE;
  layers: Layer[] = [];
  activeLayer: Layer | null = null;
  loading = true;
  saving = false;

  // Fabric.js canvas instance
  canvas: any = null;

  // Drawing state
  isDrawing = false;
  currentShape: any = null;
  polygonPoints: any[] = [];

  // Style properties
  currentColor = '#FF0000';
  currentStrokeWidth = 2;
  currentFillColor = 'rgba(255, 0, 0, 0.3)';

  private subscriptions: Subscription[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private taskService: TaskService,
    private layerService: LayerService,
    private annotationService: AnnotationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const taskId = this.route.snapshot.paramMap.get('taskId');
    if (taskId) {
      this.loadTask(taskId);
    }

    // Subscribe to layer changes
    const layerSub = this.layerService.layerState$.subscribe(state => {
      this.layers = state.layers;
      this.activeLayer = this.layerService.getActiveLayer();
      this.updateCanvasLayers();
    });
    this.subscriptions.push(layerSub);
  }

  ngAfterViewInit(): void {
    this.initializeCanvas();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    if (this.canvas) {
      this.canvas.dispose();
    }
  }

  private initializeCanvas(): void {
    if (!this.canvasRef) return;

    // Initialize Fabric.js canvas
    this.canvas = new fabric.Canvas(this.canvasRef.nativeElement, {
      width: 800,
      height: 600,
      backgroundColor: '#f8f9fa',
      selection: true,
      preserveObjectStacking: true
    });

    // Setup event listeners
    this.setupCanvasEvents();
  }

  private setupCanvasEvents(): void {
    if (!this.canvas) return;

    // Mouse down event
    this.canvas.on('mouse:down', (opt: any) => {
      if (!this.activeLayer || this.activeLayer.locked) return;

      const pointer = this.canvas.getPointer(opt.e);
      this.handleMouseDown(pointer);
    });

    // Mouse move event
    this.canvas.on('mouse:move', (opt: any) => {
      if (!this.isDrawing) return;

      const pointer = this.canvas.getPointer(opt.e);
      this.handleMouseMove(pointer);
    });

    // Mouse up event
    this.canvas.on('mouse:up', (opt: any) => {
      this.handleMouseUp();
    });

    // Object selection
    this.canvas.on('selection:created', () => {
      this.saveCanvasState();
    });

    this.canvas.on('object:modified', () => {
      this.saveCanvasState();
    });
  }

  private loadTask(taskId: string): void {
    this.taskService.getTaskById(taskId).subscribe({
      next: (task) => {
        if (task) {
          this.task = task;

          // Update task status to in progress
          if (task.status === TaskStatus.NOT_STARTED) {
            this.taskService.updateTaskStatus(taskId, TaskStatus.IN_PROGRESS).subscribe();
          }

          this.loading = false;
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: () => {
        this.router.navigate(['/dashboard']);
      }
    });
  }

  onToolChange(tool: AnnotationType): void {
    this.currentTool = tool;

    // Reset drawing state
    this.isDrawing = false;
    this.currentShape = null;
    this.polygonPoints = [];

    // Set canvas selection mode
    if (this.canvas) {
      this.canvas.selection = (tool === AnnotationType.RECTANGLE || tool === AnnotationType.CIRCLE);
    }
  }

  private handleMouseDown(pointer: any): void {
    if (!this.canvas || !this.activeLayer) return;

    this.isDrawing = true;

    switch (this.currentTool) {
      case AnnotationType.RECTANGLE:
        this.startDrawingRectangle(pointer);
        break;
      case AnnotationType.CIRCLE:
        this.startDrawingCircle(pointer);
        break;
      case AnnotationType.POLYGON:
        this.handlePolygonClick(pointer);
        break;
      case AnnotationType.TEXT:
        this.addTextAnnotation(pointer);
        break;
    }
  }

  private handleMouseMove(pointer: any): void {
    if (!this.isDrawing || !this.currentShape) return;

    switch (this.currentTool) {
      case AnnotationType.RECTANGLE:
        this.updateRectangle(pointer);
        break;
      case AnnotationType.CIRCLE:
        this.updateCircle(pointer);
        break;
    }
  }

  private handleMouseUp(): void {
    if (!this.isDrawing) return;

    if (this.currentTool !== AnnotationType.POLYGON) {
      this.isDrawing = false;

      if (this.currentShape && this.activeLayer) {
        // Add layer ID to shape (using any to add custom properties)
        (this.currentShape as any).layerId = this.activeLayer.id;
        (this.currentShape as any).layerColor = this.activeLayer.color;

        // Save state for undo/redo
        this.saveCanvasState();
      }

      this.currentShape = null;
    }
  }

  // Rectangle drawing
  private startDrawingRectangle(pointer: any): void {
    const rect = new fabric.Rect({
      left: pointer.x,
      top: pointer.y,
      width: 0,
      height: 0,
      fill: this.currentFillColor,
      stroke: this.currentColor,
      strokeWidth: this.currentStrokeWidth,
      selectable: true,
      hasControls: true
    });

    this.canvas.add(rect);
    this.currentShape = rect;
  }

  private updateRectangle(pointer: any): void {
    if (!this.currentShape) return;

    const width = pointer.x - this.currentShape.left;
    const height = pointer.y - this.currentShape.top;

    this.currentShape.set({ width: Math.abs(width), height: Math.abs(height) });

    if (width < 0) {
      this.currentShape.set({ left: pointer.x });
    }
    if (height < 0) {
      this.currentShape.set({ top: pointer.y });
    }

    this.canvas.renderAll();
  }

  // Circle drawing
  private startDrawingCircle(pointer: any): void {
    const circle = new fabric.Circle({
      left: pointer.x,
      top: pointer.y,
      radius: 0,
      fill: this.currentFillColor,
      stroke: this.currentColor,
      strokeWidth: this.currentStrokeWidth,
      selectable: true,
      hasControls: true,
      originX: 'center',
      originY: 'center'
    });

    this.canvas.add(circle);
    this.currentShape = circle;
  }

  private updateCircle(pointer: any): void {
    if (!this.currentShape) return;

    const dx = pointer.x - this.currentShape.left;
    const dy = pointer.y - this.currentShape.top;
    const radius = Math.sqrt(dx * dx + dy * dy);

    this.currentShape.set({ radius: radius });
    this.canvas.renderAll();
  }

  // Polygon drawing
  private handlePolygonClick(pointer: any): void {
    const point = new fabric.Circle({
      radius: 5,
      fill: this.currentColor,
      left: pointer.x,
      top: pointer.y,
      originX: 'center',
      originY: 'center',
      selectable: false
    });

    this.canvas.add(point);
    this.polygonPoints.push({ x: pointer.x, y: pointer.y, visual: point });

    // Draw lines between points
    if (this.polygonPoints.length > 1) {
      const lastTwo = this.polygonPoints.slice(-2);
      const line = new fabric.Line(
        [lastTwo[0].x, lastTwo[0].y, lastTwo[1].x, lastTwo[1].y],
        {
          stroke: this.currentColor,
          strokeWidth: this.currentStrokeWidth,
          selectable: false
        }
      );
      this.canvas.add(line);
    }

    this.canvas.renderAll();
  }

  finishPolygon(): void {
    if (this.polygonPoints.length < 3) {
      alert('A polygon needs at least 3 points');
      this.cancelPolygon();
      return;
    }

    // Create polygon from points
    const points = this.polygonPoints.map(p => ({ x: p.x, y: p.y }));
    const polygon = new fabric.Polygon(points, {
      fill: this.currentFillColor,
      stroke: this.currentColor,
      strokeWidth: this.currentStrokeWidth,
      selectable: true,
      hasControls: true
    });

    // Remove temporary points and lines
    this.polygonPoints.forEach(p => this.canvas.remove(p.visual));
    const objects = this.canvas.getObjects();
    objects.forEach((obj: any) => {
      if (obj.type === 'line' && !obj.selectable) {
        this.canvas.remove(obj);
      }
    });

    // Add polygon
    if (this.activeLayer) {
      (polygon as any).layerId = this.activeLayer.id;
      (polygon as any).layerColor = this.activeLayer.color;
    }

    this.canvas.add(polygon);
    this.saveCanvasState();

    // Reset
    this.polygonPoints = [];
    this.isDrawing = false;
    this.canvas.renderAll();
  }

  cancelPolygon(): void {
    // Remove temporary points and lines
    this.polygonPoints.forEach(p => this.canvas.remove(p.visual));
    const objects = this.canvas.getObjects();
    objects.forEach((obj: any) => {
      if (obj.type === 'line' && !obj.selectable) {
        this.canvas.remove(obj);
      }
    });

    this.polygonPoints = [];
    this.isDrawing = false;
    this.canvas.renderAll();
  }

  // Text annotation
  private addTextAnnotation(pointer: any): void {
    const text = prompt('Enter annotation text:');
    if (!text) return;

    const textObj = new fabric.IText(text, {
      left: pointer.x,
      top: pointer.y,
      fontSize: 20,
      fill: this.currentColor,
      selectable: true,
      hasControls: true
    });

    if (this.activeLayer) {
      (textObj as any).layerId = this.activeLayer.id;
      (textObj as any).layerColor = this.activeLayer.color;
    }

    this.canvas.add(textObj);
    this.saveCanvasState();
    this.isDrawing = false;
  }

  canUndo(): boolean {
    return this.annotationService.canUndo();
  }

  canRedo(): boolean {
    return this.annotationService.canRedo();
  }

  // Undo/Redo with annotation service
  undo(): void {
    if (!this.canvas || !this.annotationService.canUndo()) return;

    const success = this.annotationService.undo(this.canvas);
    if (success) {
      this.canvas.renderAll();
    }
  }

  redo(): void {
    if (!this.canvas || !this.annotationService.canRedo()) return;

    const success = this.annotationService.redo(this.canvas);
    if (success) {
      this.canvas.renderAll();
    }
  }

  private saveCanvasState(): void {
    if (!this.canvas) return;

    this.annotationService.saveState(this.canvas);
  }

  // Delete selected objects
  deleteSelected(): void {
    if (!this.canvas) return;

    const activeObjects = this.canvas.getActiveObjects();
    if (activeObjects.length === 0) return;

    if (confirm(`Delete ${activeObjects.length} selected object(s)?`)) {
      activeObjects.forEach((obj: any) => {
        this.canvas.remove(obj);
      });

      this.canvas.discardActiveObject();
      this.saveCanvasState();
      this.canvas.renderAll();
    }
  }

  // Layer management
  private updateCanvasLayers(): void {
    if (!this.canvas || !this.layers) return;

    const objects = this.canvas.getObjects();

    objects.forEach((obj: any) => {
      const layer = this.layers.find(l => l.id === obj.layerId);

      if (layer) {
        // Update visibility
        obj.visible = layer.visible;

        // Update selectability based on lock
        obj.selectable = !layer.locked;
        obj.evented = !layer.locked;

        // Update opacity
        obj.opacity = layer.opacity;
      }
    });

    this.canvas.renderAll();
  }

  // Color and size controls
  changeColor(color: string): void {
    this.currentColor = color;
    this.currentFillColor = this.hexToRgba(color, 0.3);

    // Update selected objects
    if (this.canvas) {
      const activeObjects = this.canvas.getActiveObjects();
      activeObjects.forEach((obj: any) => {
        if (obj.type === 'i-text' || obj.type === 'text') {
          obj.set({ fill: color });
        } else {
          obj.set({ stroke: color, fill: this.hexToRgba(color, 0.3) });
        }
      });

      if (activeObjects.length > 0) {
        this.saveCanvasState();
        this.canvas.renderAll();
      }
    }
  }

  changeStrokeWidth(width: number): void {
    this.currentStrokeWidth = width;

    // Update selected objects
    if (this.canvas) {
      const activeObjects = this.canvas.getActiveObjects();
      activeObjects.forEach((obj: any) => {
        obj.set({ strokeWidth: width });
      });

      if (activeObjects.length > 0) {
        this.saveCanvasState();
        this.canvas.renderAll();
      }
    }
  }

  changeFontSize(size: number): void {
    if (!this.canvas) return;

    const activeObjects = this.canvas.getActiveObjects();
    activeObjects.forEach((obj: any) => {
      if (obj.type === 'i-text' || obj.type === 'text') {
        obj.set({ fontSize: size });
      }
    });

    if (activeObjects.length > 0) {
      this.saveCanvasState();
      this.canvas.renderAll();
    }
  }

  private hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  saveAnnotations(): void {
    if (!this.task || !this.canvas) return;

    this.saving = true;
    const user = this.authService.currentUserValue;
    if (!user) {
      this.saving = false;
      return;
    }

    try {
      // Export canvas data
      const annotationData = this.annotationService.exportAnnotations(
        this.canvas,
        this.task.id,
        this.task.imageUrl,
        this.layers,
        user.id
      );

      // Save to localStorage with error handling
      let savedAnnotations: Record<string, any> = {};
      const storedData = localStorage.getItem('annotations');

      if (storedData) {
        try {
          savedAnnotations = JSON.parse(storedData);
        } catch (parseError) {
          console.error('Failed to parse existing annotations. Starting fresh.', parseError);
          savedAnnotations = {};
        }
      }

      savedAnnotations[this.task.id] = annotationData;

      try {
        localStorage.setItem('annotations', JSON.stringify(savedAnnotations));
        this.saving = false;
        alert('Annotations saved successfully!');
      } catch (storageError) {
        console.error('Failed to save to localStorage:', storageError);
        if (storageError instanceof DOMException && storageError.name === 'QuotaExceededError') {
          alert('Storage quota exceeded. Please export your annotations and clear old data.');
        } else {
          alert('Failed to save annotations. Please try exporting instead.');
        }
        this.saving = false;
      }
    } catch (error) {
      console.error('Save failed:', error);
      this.saving = false;
      alert('Failed to save annotations: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  exportAnnotations(): void {
    if (!this.task || !this.canvas) return;

    const user = this.authService.currentUserValue;
    if (!user) return;

    try {
      // Export as JSON
      const annotationData = this.annotationService.exportAnnotations(
        this.canvas,
        this.task.id,
        this.task.imageUrl,
        this.layers,
        user.id
      );

      // Create download link
      const dataStr = JSON.stringify(annotationData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `annotations_${this.task.id}_${Date.now()}.json`;
      link.click();

      URL.revokeObjectURL(url);

      alert('Annotations exported successfully!');
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export annotations');
    }
  }

  loadSavedAnnotations(): void {
    if (!this.task || !this.canvas) return;

    try {
      const storedData = localStorage.getItem('annotations');
      if (!storedData) {
        alert('No saved annotations found.');
        return;
      }

      let savedAnnotations: Record<string, any> = {};
      try {
        savedAnnotations = JSON.parse(storedData);
      } catch (parseError) {
        console.error('Failed to parse annotations data:', parseError);
        alert('Saved annotations are corrupted. Please clear storage and try again.');
        return;
      }

      const annotationData = savedAnnotations[this.task.id];

      if (annotationData) {
        try {
          this.annotationService.importAnnotations(this.canvas, annotationData);
          alert('Annotations loaded successfully!');
        } catch (importError) {
          console.error('Failed to import annotations:', importError);
          alert('Failed to load annotations: Invalid format');
        }
      } else {
        alert('No saved annotations found for this task.');
      }
    } catch (error) {
      console.error('Load failed:', error);
      alert('Failed to load annotations: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }

  markAsComplete(): void {
    if (!this.task) return;

    if (confirm('Mark this task as complete?')) {
      this.saveAnnotations();
      this.taskService.updateTaskStatus(this.task.id, TaskStatus.COMPLETED).subscribe({
        next: () => {
          this.router.navigate(['/dashboard']);
        }
      });
    }
  }

  backToDashboard(): void {
    if (confirm('Are you sure? Unsaved changes will be lost.')) {
      this.router.navigate(['/dashboard']);
    }
  }
}

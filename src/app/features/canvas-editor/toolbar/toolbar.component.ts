import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AnnotationType, DrawingTool } from '../../../core/models/annotation.model';

@Component({
  selector: 'app-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss']
})
export class ToolbarComponent {
  @Input() currentTool: AnnotationType = AnnotationType.RECTANGLE;
  @Input() canUndo = false;
  @Input() canRedo = false;

  @Output() toolChange = new EventEmitter<AnnotationType>();
  @Output() undo = new EventEmitter<void>();
  @Output() redo = new EventEmitter<void>();
  @Output() deleteSelected = new EventEmitter<void>();
  @Output() save = new EventEmitter<void>();
  @Output() export = new EventEmitter<void>();

  tools: DrawingTool[] = [
    {
      type: AnnotationType.RECTANGLE,
      icon: '⬛',
      label: 'Rectangle',
      cursor: 'crosshair'
    },
    {
      type: AnnotationType.CIRCLE,
      icon: '⚫',
      label: 'Circle',
      cursor: 'crosshair'
    },
    {
      type: AnnotationType.POLYGON,
      icon: '🔷',
      label: 'Polygon',
      cursor: 'crosshair'
    },
    {
      type: AnnotationType.TEXT,
      icon: 'T',
      label: 'Text',
      cursor: 'text'
    }
  ];

  AnnotationType = AnnotationType;

  selectTool(tool: AnnotationType): void {
    this.toolChange.emit(tool);
  }

  onUndo(): void {
    this.undo.emit();
  }

  onRedo(): void {
    this.redo.emit();
  }

  onDelete(): void {
    this.deleteSelected.emit();
  }

  onSave(): void {
    this.save.emit();
  }

  onExport(): void {
    this.export.emit();
  }
}

import { Injectable } from '@angular/core';
import * as fabric from 'fabric';
import { AnnotationData, AnnotationMetadata, LayerData } from '../models/annotation.model';

@Injectable({
  providedIn: 'root'
})
export class AnnotationService {
  private undoStack: string[] = [];
  private redoStack: string[] = [];
  private readonly MAX_HISTORY_SIZE = 50;

  constructor() { }

  // Save canvas state for undo
  saveState(canvas: any): void {
    const json = JSON.stringify(canvas.toJSON ? canvas.toJSON(['layerId', 'layerColor']) : canvas);
    this.undoStack.push(json);

    // Limit stack size
    if (this.undoStack.length > this.MAX_HISTORY_SIZE) {
      this.undoStack.shift();
    }

    // Clear redo stack when new action is performed
    this.redoStack = [];
  }

  // Undo last action
  undo(canvas: any): boolean {
    if (this.undoStack.length <= 1) {
      return false;
    }

    const currentState = this.undoStack.pop();
    if (currentState) {
      this.redoStack.push(currentState);
    }

    const previousState = this.undoStack[this.undoStack.length - 1];
    if (previousState) {
      this.loadCanvasState(canvas, previousState);
      return true;
    }

    return false;
  }

  // Redo last undone action
  redo(canvas: any): boolean {
    if (this.redoStack.length === 0) {
      return false;
    }

    const state = this.redoStack.pop();
    if (state) {
      this.undoStack.push(state);
      this.loadCanvasState(canvas, state);
      return true;
    }

    return false;
  }

  // Check if undo is available
  canUndo(): boolean {
    return this.undoStack.length > 1;
  }

  // Check if redo is available
  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  // Clear undo/redo stacks
  clearHistory(): void {
    this.undoStack = [];
    this.redoStack = [];
  }

  // Export annotations to JSON
  exportAnnotations(
    canvas: any,
    taskId: string,
    imageUrl: string,
    layers: any[],
    userId: string
  ): AnnotationData {
    const canvasObjects = canvas.getObjects ? canvas.getObjects() : [];

    // Group objects by layer
    const layersData: LayerData[] = layers.map(layer => {
      const layerObjects = canvasObjects
        .filter((obj: any) => obj.layerId === layer.id)
        .map((obj: any) => obj.toJSON ? obj.toJSON() : obj);

      return {
        id: layer.id,
        name: layer.name,
        visible: layer.visible,
        locked: layer.locked,
        opacity: layer.opacity,
        objects: layerObjects
      };
    });

    const metadata: AnnotationMetadata = {
      createdBy: userId,
      createdAt: new Date(),
      lastModifiedBy: userId,
      lastModifiedAt: new Date(),
      totalAnnotations: canvasObjects.length
    };

    return {
      version: '1.0',
      taskId: taskId,
      imageUrl: imageUrl,
      layers: layersData,
      canvasWidth: canvas.getWidth ? canvas.getWidth() : 800,
      canvasHeight: canvas.getHeight ? canvas.getHeight() : 600,
      metadata: metadata
    };
  }

  // Import annotations from JSON
  importAnnotations(
    canvas: any,
    annotationData: AnnotationData,
    callback?: () => void
  ): void {
    if (canvas.clear) {
      canvas.clear();
    }

    // Load each layer's objects - simplified for compatibility
    if (canvas.loadFromJSON) {
      const canvasData = {
        version: annotationData.version,
        objects: annotationData.layers.flatMap(layer => layer.objects)
      };

      canvas.loadFromJSON(canvasData, () => {
        if (canvas.renderAll) canvas.renderAll();
        if (callback) callback();
      });
    }

    // Resize canvas if needed
    if (annotationData.canvasWidth && annotationData.canvasHeight) {
      if (canvas.setWidth) canvas.setWidth(annotationData.canvasWidth);
      if (canvas.setHeight) canvas.setHeight(annotationData.canvasHeight);
    }
  }

  // Load canvas state from JSON string
  private loadCanvasState(canvas: any, jsonString: string): void {
    if (canvas.loadFromJSON) {
      canvas.loadFromJSON(JSON.parse(jsonString), () => {
        if (canvas.renderAll) canvas.renderAll();
      });
    }
  }

  // Download annotations as JSON file
  downloadAnnotationsAsFile(annotationData: AnnotationData, filename?: string): void {
    const json = JSON.stringify(annotationData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `annotations-${annotationData.taskId}-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Load annotations from file
  loadAnnotationsFromFile(file: File): Promise<AnnotationData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e: any) => {
        try {
          const annotationData: AnnotationData = JSON.parse(e.target.result);
          resolve(annotationData);
        } catch (error) {
          reject(new Error('Invalid annotation file format'));
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      reader.readAsText(file);
    });
  }

  // Create annotation object with metadata
  createAnnotationObject(
    fabricObject: any,
    layerId: string,
    userId: string
  ): any {
    fabricObject.layerId = layerId;
    fabricObject.createdBy = userId;
    fabricObject.createdAt = new Date().toISOString();
    return fabricObject;
  }

  // Get statistics about annotations
  getAnnotationStats(annotationData: AnnotationData): {
    totalLayers: number;
    totalObjects: number;
    objectsByType: { [key: string]: number };
  } {
    let totalObjects = 0;
    const objectsByType: { [key: string]: number } = {};

    annotationData.layers.forEach(layer => {
      totalObjects += layer.objects.length;

      layer.objects.forEach(obj => {
        const type = obj.type || 'unknown';
        objectsByType[type] = (objectsByType[type] || 0) + 1;
      });
    });

    return {
      totalLayers: annotationData.layers.length,
      totalObjects: totalObjects,
      objectsByType: objectsByType
    };
  }
}

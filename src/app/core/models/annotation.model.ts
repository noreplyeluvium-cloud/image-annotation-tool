export interface Annotation {
  id: string;
  taskId: string;
  layerId: string;
  type: AnnotationType;
  data: any; // Fabric.js object data
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum AnnotationType {
  RECTANGLE = 'rectangle',
  CIRCLE = 'circle',
  POLYGON = 'polygon',
  TEXT = 'text',
  LINE = 'line'
}

export interface AnnotationData {
  version: string;
  taskId: string;
  imageUrl: string;
  layers: LayerData[];
  canvasWidth: number;
  canvasHeight: number;
  metadata: AnnotationMetadata;
}

export interface LayerData {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  objects: any[]; // Serialized Fabric.js objects
}

export interface AnnotationMetadata {
  createdBy: string;
  createdAt: Date;
  lastModifiedBy: string;
  lastModifiedAt: Date;
  totalAnnotations: number;
}

export interface DrawingTool {
  type: AnnotationType;
  icon: string;
  label: string;
  cursor: string;
}

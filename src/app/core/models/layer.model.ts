export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  active: boolean;
  opacity: number;
  objects: any[]; // Fabric.js objects
  createdAt: Date;
  color?: string; // Optional color for layer identification
}

export interface LayerState {
  layers: Layer[];
  activeLayerId: string | null;
}

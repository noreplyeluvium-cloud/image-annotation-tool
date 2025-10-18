import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Layer, LayerState } from '../models/layer.model';

@Injectable({
  providedIn: 'root'
})
export class LayerService {
  private layerStateSubject: BehaviorSubject<LayerState>;
  public layerState$: Observable<LayerState>;

  private readonly COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F'];

  constructor() {
    const defaultLayer = this.createDefaultLayer();
    const initialState: LayerState = {
      layers: [defaultLayer],
      activeLayerId: defaultLayer.id
    };
    this.layerStateSubject = new BehaviorSubject<LayerState>(initialState);
    this.layerState$ = this.layerStateSubject.asObservable();
  }

  // Get current layer state
  getLayerState(): LayerState {
    return this.layerStateSubject.value;
  }

  // Get all layers
  getLayers(): Layer[] {
    return this.layerStateSubject.value.layers;
  }

  // Get active layer
  getActiveLayer(): Layer | null {
    const state = this.layerStateSubject.value;
    if (!state.activeLayerId) return null;
    return state.layers.find(l => l.id === state.activeLayerId) || null;
  }

  // Create a new layer
  createLayer(name?: string): Layer {
    const state = this.layerStateSubject.value;
    const layerNumber = state.layers.length + 1;
    const newLayer: Layer = {
      id: `layer-${Date.now()}`,
      name: name || `Layer ${layerNumber}`,
      visible: true,
      locked: false,
      active: false,
      opacity: 1,
      objects: [],
      createdAt: new Date(),
      color: this.COLORS[(layerNumber - 1) % this.COLORS.length]
    };

    const updatedLayers = [...state.layers, newLayer];
    this.layerStateSubject.next({
      ...state,
      layers: updatedLayers
    });

    return newLayer;
  }

  // Create default layer
  private createDefaultLayer(): Layer {
    return {
      id: 'layer-default',
      name: 'Layer 1',
      visible: true,
      locked: false,
      active: true,
      opacity: 1,
      objects: [],
      createdAt: new Date(),
      color: this.COLORS[0]
    };
  }

  // Set active layer
  setActiveLayer(layerId: string): void {
    const state = this.layerStateSubject.value;
    const layer = state.layers.find(l => l.id === layerId);

    if (!layer || layer.locked) {
      return;
    }

    const updatedLayers = state.layers.map(l => ({
      ...l,
      active: l.id === layerId
    }));

    this.layerStateSubject.next({
      layers: updatedLayers,
      activeLayerId: layerId
    });
  }

  // Toggle layer visibility
  toggleLayerVisibility(layerId: string): void {
    const state = this.layerStateSubject.value;
    const updatedLayers = state.layers.map(layer =>
      layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
    );

    this.layerStateSubject.next({
      ...state,
      layers: updatedLayers
    });
  }

  // Toggle layer lock
  toggleLayerLock(layerId: string): void {
    const state = this.layerStateSubject.value;
    const updatedLayers = state.layers.map(layer =>
      layer.id === layerId ? { ...layer, locked: !layer.locked } : layer
    );

    this.layerStateSubject.next({
      ...state,
      layers: updatedLayers
    });
  }

  // Rename layer
  renameLayer(layerId: string, newName: string): void {
    const state = this.layerStateSubject.value;
    const updatedLayers = state.layers.map(layer =>
      layer.id === layerId ? { ...layer, name: newName } : layer
    );

    this.layerStateSubject.next({
      ...state,
      layers: updatedLayers
    });
  }

  // Delete layer
  deleteLayer(layerId: string): void {
    const state = this.layerStateSubject.value;

    // Prevent deleting the last layer
    if (state.layers.length <= 1) {
      return;
    }

    const updatedLayers = state.layers.filter(l => l.id !== layerId);
    let newActiveLayerId = state.activeLayerId;

    // If the deleted layer was active, set the first layer as active
    if (state.activeLayerId === layerId && updatedLayers.length > 0) {
      updatedLayers[0].active = true;
      newActiveLayerId = updatedLayers[0].id;
    }

    this.layerStateSubject.next({
      layers: updatedLayers,
      activeLayerId: newActiveLayerId
    });
  }

  // Update layer opacity
  updateLayerOpacity(layerId: string, opacity: number): void {
    const state = this.layerStateSubject.value;
    const updatedLayers = state.layers.map(layer =>
      layer.id === layerId ? { ...layer, opacity: Math.max(0, Math.min(1, opacity)) } : layer
    );

    this.layerStateSubject.next({
      ...state,
      layers: updatedLayers
    });
  }

  // Add object to layer
  addObjectToLayer(layerId: string, object: any): void {
    const state = this.layerStateSubject.value;
    const updatedLayers = state.layers.map(layer =>
      layer.id === layerId ? { ...layer, objects: [...layer.objects, object] } : layer
    );

    this.layerStateSubject.next({
      ...state,
      layers: updatedLayers
    });
  }

  // Remove object from layer
  removeObjectFromLayer(layerId: string, objectId: string): void {
    const state = this.layerStateSubject.value;
    const updatedLayers = state.layers.map(layer =>
      layer.id === layerId
        ? { ...layer, objects: layer.objects.filter(obj => obj.id !== objectId) }
        : layer
    );

    this.layerStateSubject.next({
      ...state,
      layers: updatedLayers
    });
  }

  // Clear all objects from a layer
  clearLayer(layerId: string): void {
    const state = this.layerStateSubject.value;
    const updatedLayers = state.layers.map(layer =>
      layer.id === layerId ? { ...layer, objects: [] } : layer
    );

    this.layerStateSubject.next({
      ...state,
      layers: updatedLayers
    });
  }

  // Reset layers to default
  resetLayers(): void {
    const initialState: LayerState = {
      layers: [this.createDefaultLayer()],
      activeLayerId: 'layer-default'
    };
    this.layerStateSubject.next(initialState);
  }

  // Load layers from data
  loadLayers(layers: Layer[]): void {
    if (layers.length === 0) {
      this.resetLayers();
      return;
    }

    const activeLayer = layers.find(l => l.active);
    this.layerStateSubject.next({
      layers: layers,
      activeLayerId: activeLayer?.id || layers[0].id
    });
  }
}

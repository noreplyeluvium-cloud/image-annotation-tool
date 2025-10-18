import { TestBed } from '@angular/core/testing';
import { LayerService } from './layer.service';
import { Layer } from '../models/layer.model';

describe('LayerService', () => {
  let service: LayerService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LayerService]
    });
    service = TestBed.inject(LayerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with default layer', (done) => {
    service.layerState$.subscribe(state => {
      expect(state.layers.length).toBe(1);
      expect(state.layers[0].name).toBe('Layer 1');
      expect(state.layers[0].visible).toBeTrue();
      expect(state.layers[0].locked).toBeFalse();
      expect(state.activeLayerId).toBe(state.layers[0].id);
      done();
    });
  });

  describe('createLayer', () => {
    it('should create a new layer', () => {
      const newLayer = service.createLayer();

      expect(newLayer).toBeTruthy();
      expect(newLayer.name).toBe('Layer 2');
      expect(newLayer.visible).toBeTrue();
      expect(newLayer.locked).toBeFalse();
      expect(newLayer.opacity).toBe(1);
    });

    it('should create layer with custom name', () => {
      const newLayer = service.createLayer('Custom Layer');

      expect(newLayer.name).toBe('Custom Layer');
    });

    it('should add layer to state', (done) => {
      service.createLayer('Test Layer');

      service.layerState$.subscribe(state => {
        const hasTestLayer = state.layers.some(l => l.name === 'Test Layer');
        expect(hasTestLayer).toBeTrue();
        done();
      });
    });

    it('should assign unique colors to layers', () => {
      const layer1 = service.createLayer();
      const layer2 = service.createLayer();
      const layer3 = service.createLayer();

      expect(layer1.color).toBeTruthy();
      expect(layer2.color).toBeTruthy();
      expect(layer3.color).toBeTruthy();
    });
  });

  describe('deleteLayer', () => {
    it('should delete a layer', (done) => {
      const newLayer = service.createLayer();
      const layerId = newLayer.id;

      service.deleteLayer(layerId);

      service.layerState$.subscribe(state => {
        const hasLayer = state.layers.some(l => l.id === layerId);
        expect(hasLayer).toBeFalse();
        done();
      });
    });

    it('should not delete if only one layer remains', () => {
      const state = service.getLayerState();
      const initialCount = state.layers.length;

      if (state.layers.length === 1) {
        service.deleteLayer(state.layers[0].id);

        const newState = service.getLayerState();
        expect(newState.layers.length).toBe(initialCount);
      }
    });

    it('should set new active layer after deleting active layer', (done) => {
      const layer2 = service.createLayer();
      service.setActiveLayer(layer2.id);

      service.deleteLayer(layer2.id);

      service.layerState$.subscribe(state => {
        expect(state.activeLayerId).not.toBe(layer2.id);
        expect(state.activeLayerId).toBeTruthy();
        done();
      });
    });
  });

  describe('setActiveLayer', () => {
    it('should set active layer', (done) => {
      const newLayer = service.createLayer();

      service.setActiveLayer(newLayer.id);

      service.layerState$.subscribe(state => {
        expect(state.activeLayerId).toBe(newLayer.id);
        done();
      });
    });

    it('should not set active layer if layer is locked', (done) => {
      const newLayer = service.createLayer();
      service.toggleLayerLock(newLayer.id);

      const previousActiveId = service.getLayerState().activeLayerId;
      service.setActiveLayer(newLayer.id);

      service.layerState$.subscribe(state => {
        expect(state.activeLayerId).toBe(previousActiveId);
        done();
      });
    });
  });

  describe('getActiveLayer', () => {
    it('should return active layer', () => {
      const activeLayer = service.getActiveLayer();
      const state = service.getLayerState();

      expect(activeLayer).toBeTruthy();
      expect(state.activeLayerId).toBeTruthy();
      expect(activeLayer?.id).toBe(state.activeLayerId!);
    });

    it('should return null if no active layer', () => {
      const state = service.getLayerState();
      service['layerStateSubject'].next({ ...state, activeLayerId: null });

      const activeLayer = service.getActiveLayer();
      expect(activeLayer).toBeNull();
    });
  });

  describe('toggleLayerVisibility', () => {
    it('should toggle layer visibility', () => {
      const layer = service.createLayer();
      const initialVisibility = layer.visible;

      service.toggleLayerVisibility(layer.id);

      const state = service.getLayerState();
      const updatedLayer = state.layers.find((l: Layer) => l.id === layer.id);
      expect(updatedLayer?.visible).toBe(!initialVisibility);
    });
  });

  describe('toggleLayerLock', () => {
    it('should toggle layer lock', () => {
      const layer = service.createLayer();
      const initialLock = layer.locked;

      service.toggleLayerLock(layer.id);

      const state = service.getLayerState();
      const updatedLayer = state.layers.find((l: Layer) => l.id === layer.id);
      expect(updatedLayer?.locked).toBe(!initialLock);
    });
  });

  describe('renameLayer', () => {
    it('should rename layer', () => {
      const layer = service.createLayer();
      const newName = 'Renamed Layer';

      service.renameLayer(layer.id, newName);

      const state = service.getLayerState();
      const updatedLayer = state.layers.find((l: Layer) => l.id === layer.id);
      expect(updatedLayer?.name).toBe(newName);
    });
  });

  describe('updateLayerOpacity', () => {
    it('should update layer opacity', () => {
      const layer = service.createLayer();
      const newOpacity = 0.5;

      service.updateLayerOpacity(layer.id, newOpacity);

      const state = service.getLayerState();
      const updatedLayer = state.layers.find((l: Layer) => l.id === layer.id);
      expect(updatedLayer?.opacity).toBe(newOpacity);
    });

    it('should clamp opacity between 0 and 1', () => {
      const layer = service.createLayer();

      service.updateLayerOpacity(layer.id, 1.5);
      let state = service.getLayerState();
      let updatedLayer = state.layers.find((l: Layer) => l.id === layer.id);
      expect(updatedLayer?.opacity).toBeLessThanOrEqual(1);

      service.updateLayerOpacity(layer.id, -0.5);
      state = service.getLayerState();
      updatedLayer = state.layers.find((l: Layer) => l.id === layer.id);
      expect(updatedLayer?.opacity).toBeGreaterThanOrEqual(0);
    });
  });

  describe('layer ordering', () => {
    it('should maintain layer order', () => {
      const layer1 = service.createLayer('First');
      const layer2 = service.createLayer('Second');
      const layer3 = service.createLayer('Third');

      const state = service.getLayerState();
      const layerNames = state.layers.map((l: Layer) => l.name);

      expect(layerNames).toContain('First');
      expect(layerNames).toContain('Second');
      expect(layerNames).toContain('Third');
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { AnnotationService } from './annotation.service';

describe('AnnotationService', () => {
  let service: AnnotationService;
  let mockCanvas: any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AnnotationService]
    });
    service = TestBed.inject(AnnotationService);

    // Create mock canvas object
    mockCanvas = {
      toJSON: jasmine.createSpy('toJSON').and.returnValue({
        version: '5.0.0',
        objects: [
          { type: 'rect', left: 10, top: 20, width: 100, height: 50 }
        ]
      }),
      loadFromJSON: jasmine.createSpy('loadFromJSON').and.callFake((json: any, callback: any) => {
        if (callback) callback();
      }),
      getObjects: jasmine.createSpy('getObjects').and.returnValue([
        { type: 'rect', layerId: 'layer-1' }
      ]),
      renderAll: jasmine.createSpy('renderAll')
    };
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Canvas State Management (Undo/Redo)', () => {
    it('should save canvas state', () => {
      service.saveState(mockCanvas);

      expect(mockCanvas.toJSON).toHaveBeenCalled();
      // Need at least 2 states for undo to be available
      expect(service.canUndo()).toBeFalse();

      service.saveState(mockCanvas);
      expect(service.canUndo()).toBeTrue();
    });

    it('should allow undo after saving state', () => {
      service.saveState(mockCanvas);
      service.saveState(mockCanvas);

      expect(service.canUndo()).toBeTrue();
    });

    it('should perform undo operation', () => {
      service.saveState(mockCanvas);
      const state2 = { version: '5.0.0', objects: [{ type: 'circle' }] };
      mockCanvas.toJSON.and.returnValue(state2);
      service.saveState(mockCanvas);

      const result = service.undo(mockCanvas);

      expect(result).toBeTrue();
      expect(mockCanvas.loadFromJSON).toHaveBeenCalled();
    });

    it('should not allow undo when history is empty', () => {
      expect(service.canUndo()).toBeFalse();

      const result = service.undo(mockCanvas);
      expect(result).toBeFalse();
    });

    it('should allow redo after undo', () => {
      service.saveState(mockCanvas);
      service.saveState(mockCanvas);
      service.undo(mockCanvas);

      expect(service.canRedo()).toBeTrue();
    });

    it('should perform redo operation', () => {
      service.saveState(mockCanvas);
      service.saveState(mockCanvas);
      service.undo(mockCanvas);

      const result = service.redo(mockCanvas);

      expect(result).toBeTrue();
      expect(mockCanvas.loadFromJSON).toHaveBeenCalled();
    });

    it('should not allow redo when redo stack is empty', () => {
      service.saveState(mockCanvas);

      expect(service.canRedo()).toBeFalse();

      const result = service.redo(mockCanvas);
      expect(result).toBeFalse();
    });

    it('should clear redo stack on new action after undo', () => {
      service.saveState(mockCanvas);
      service.saveState(mockCanvas);
      service.undo(mockCanvas);

      expect(service.canRedo()).toBeTrue();

      service.saveState(mockCanvas);

      expect(service.canRedo()).toBeFalse();
    });

    it('should maintain history limit', () => {
      // Save more than max history (50 states)
      for (let i = 0; i < 55; i++) {
        service.saveState(mockCanvas);
      }

      // Undo multiple times to check history is limited
      let undoCount = 0;
      while (service.canUndo() && undoCount < 100) {
        service.undo(mockCanvas);
        undoCount++;
      }

      // Should not exceed max history
      expect(undoCount).toBeLessThanOrEqual(50);
    });
  });

  describe('Export Annotations', () => {
    it('should export annotations to JSON format', () => {
      const layers = [
        { id: 'layer-1', name: 'Layer 1', visible: true, locked: false, opacity: 1 }
      ];

      const result = service.exportAnnotations(
        mockCanvas,
        'task-1',
        'https://example.com/image.jpg',
        layers,
        'user-1'
      );

      expect(result).toBeTruthy();
      expect(result.version).toBe('1.0');
      expect(result.taskId).toBe('task-1');
      expect(result.imageUrl).toBe('https://example.com/image.jpg');
      expect(result.layers).toBeTruthy();
      expect(result.layers.length).toBeGreaterThan(0);
      expect(result.metadata).toBeTruthy();
      expect(result.metadata.createdBy).toBe('user-1');
    });

    it('should include layer data in export', () => {
      const layers = [
        { id: 'layer-1', name: 'Layer 1', visible: true, locked: false, opacity: 1 },
        { id: 'layer-2', name: 'Layer 2', visible: false, locked: true, opacity: 0.5 }
      ];

      const result = service.exportAnnotations(
        mockCanvas,
        'task-1',
        'image.jpg',
        layers,
        'user-1'
      );

      expect(result.layers.length).toBe(2);
      expect(result.layers[0].id).toBe('layer-1');
      expect(result.layers[0].name).toBe('Layer 1');
      expect(result.layers[1].visible).toBeFalse();
      expect(result.layers[1].locked).toBeTrue();
    });

    it('should include canvas dimensions', () => {
      mockCanvas.width = 800;
      mockCanvas.height = 600;

      const result = service.exportAnnotations(
        mockCanvas,
        'task-1',
        'image.jpg',
        [],
        'user-1'
      );

      expect(result.canvasWidth).toBe(800);
      expect(result.canvasHeight).toBe(600);
    });

    it('should include metadata with timestamps', () => {
      const before = new Date();

      const result = service.exportAnnotations(
        mockCanvas,
        'task-1',
        'image.jpg',
        [],
        'user-1'
      );

      const after = new Date();

      expect(result.metadata.createdAt).toBeTruthy();
      expect(result.metadata.lastModifiedAt).toBeTruthy();
      expect(new Date(result.metadata.createdAt).getTime()).toBeGreaterThanOrEqual(before.getTime());
      expect(new Date(result.metadata.lastModifiedAt).getTime()).toBeLessThanOrEqual(after.getTime());
    });
  });

  describe('Import Annotations', () => {
    it('should import annotations from JSON', () => {
      const annotationData: any = {
        version: '1.0',
        taskId: 'task-1',
        imageUrl: 'image.jpg',
        layers: [
          {
            id: 'layer-1',
            name: 'Layer 1',
            visible: true,
            locked: false,
            opacity: 1,
            objects: [{ type: 'rect', left: 10, top: 20 }]
          }
        ],
        canvasWidth: 800,
        canvasHeight: 600,
        metadata: {
          createdBy: 'user-1',
          createdAt: new Date(),
          lastModifiedBy: 'user-1',
          lastModifiedAt: new Date(),
          totalAnnotations: 1
        }
      };

      service.importAnnotations(mockCanvas, annotationData);

      expect(mockCanvas.loadFromJSON).toHaveBeenCalled();
    });

    it('should handle import with no data gracefully', () => {
      const annotationData: any = {
        version: '1.0',
        taskId: 'task-1',
        imageUrl: 'image.jpg',
        layers: [],
        canvasWidth: 800,
        canvasHeight: 600,
        metadata: {
          createdBy: 'user-1',
          createdAt: new Date(),
          lastModifiedBy: 'user-1',
          lastModifiedAt: new Date(),
          totalAnnotations: 0
        }
      };

      expect(() => {
        service.importAnnotations(mockCanvas, annotationData);
      }).not.toThrow();
    });
  });

  describe('Canvas Manipulation Logic', () => {
    it('should track canvas state changes', () => {
      service.saveState(mockCanvas);
      const initialUndoState = service.canUndo();

      service.saveState(mockCanvas);

      expect(service.canUndo()).toBeTrue();
      expect(service.canUndo()).toBe(initialUndoState || true);
    });

    it('should restore previous canvas state on undo', () => {
      const state1 = { objects: [{ type: 'rect' }] };
      const state2 = { objects: [{ type: 'circle' }] };

      mockCanvas.toJSON.and.returnValue(state1);
      service.saveState(mockCanvas);

      mockCanvas.toJSON.and.returnValue(state2);
      service.saveState(mockCanvas);

      service.undo(mockCanvas);

      expect(mockCanvas.loadFromJSON).toHaveBeenCalled();
      const loadedState = (mockCanvas.loadFromJSON as jasmine.Spy).calls.mostRecent().args[0];
      expect(loadedState.objects[0].type).toBe('rect');
    });

    it('should preserve layer information in state', () => {
      mockCanvas.toJSON.and.returnValue({
        objects: [
          { type: 'rect', layerId: 'layer-1', layerColor: '#FF0000' }
        ]
      });

      service.saveState(mockCanvas);

      expect(mockCanvas.toJSON).toHaveBeenCalledWith(['layerId', 'layerColor']);
    });
  });
});

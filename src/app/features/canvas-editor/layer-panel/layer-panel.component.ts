import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { LayerService } from '../../../core/services/layer.service';
import { Layer } from '../../../core/models/layer.model';

@Component({
  selector: 'app-layer-panel',
  templateUrl: './layer-panel.component.html',
  styleUrls: ['./layer-panel.component.scss']
})
export class LayerPanelComponent implements OnInit, OnDestroy {
  layers: Layer[] = [];
  activeLayerId: string | null = null;
  private subscription: Subscription | null = null;

  constructor(private layerService: LayerService) {}

  ngOnInit(): void {
    this.subscription = this.layerService.layerState$.subscribe(state => {
      this.layers = state.layers;
      this.activeLayerId = state.activeLayerId;
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  addLayer(): void {
    this.layerService.createLayer();
  }

  selectLayer(layerId: string): void {
    this.layerService.setActiveLayer(layerId);
  }

  toggleVisibility(layerId: string, event: Event): void {
    event.stopPropagation();
    this.layerService.toggleLayerVisibility(layerId);
  }

  toggleLock(layerId: string, event: Event): void {
    event.stopPropagation();
    this.layerService.toggleLayerLock(layerId);
  }

  deleteLayer(layerId: string, event: Event): void {
    event.stopPropagation();
    if (this.layers.length <= 1) {
      alert('Cannot delete the last layer');
      return;
    }
    if (confirm('Are you sure you want to delete this layer?')) {
      this.layerService.deleteLayer(layerId);
    }
  }

  renameLayer(layer: Layer): void {
    const newName = prompt('Enter new layer name:', layer.name);
    if (newName && newName.trim()) {
      this.layerService.renameLayer(layer.id, newName.trim());
    }
  }

  updateOpacity(layerId: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const opacity = parseFloat(input.value);
    this.layerService.updateLayerOpacity(layerId, opacity);
  }
}

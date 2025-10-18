import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './features/login/login.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { CanvasEditorComponent } from './features/canvas-editor/canvas-editor.component';
import { LayerPanelComponent } from './features/canvas-editor/layer-panel/layer-panel.component';
import { ToolbarComponent } from './features/canvas-editor/toolbar/toolbar.component';

// Services
import { AuthService } from './core/services/auth.service';
import { TaskService } from './core/services/task.service';
import { LayerService } from './core/services/layer.service';
import { AnnotationService } from './core/services/annotation.service';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    DashboardComponent,
    CanvasEditorComponent,
    LayerPanelComponent,
    ToolbarComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    CommonModule
  ],
  providers: [
    AuthService,
    TaskService,
    LayerService,
    AnnotationService
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }


  # Image Annotation Tool

  ## 📋 The Case

  ### Scenario Overview
 You are tasked with building a **web-based data annotation tool** for an organization that needs to label and
  annotate images for machine learning. The tool should allow users to interact with a canvas, where they can create
   annotations, manage multiple layers, and collaborate with others. Additionally, tasks should be assigned to
  different users, and each user's progress should be tracked.

  The solution must be developed using **Angular** as the frontend framework and **Fabric.js** for canvas
  manipulation.

  ## 🎯 Main Functionalities

  ### 1. Canvas-based Annotation
  Users should be able to:
  - Draw shapes (rectangles, circles, polygons) on images
  - Add text annotations
  - Manipulate annotations on a canvas
  - Resize, move, rotate, and delete shapes

  ### 2. Multi-Layer Support
  The tool supports multiple layers where:
  - Annotations on different layers can be hidden, shown, or locked
  - Each layer represents a different category of annotations (e.g., bounding boxes, labels)
  - Layer visibility and opacity controls
  - Color-coded layer identification

  ### 3. Task Assignment
  Multiple users can:
  - Log in with different roles (Admin, Annotator)
  - View their assigned tasks
  - Track annotation progress
  - Mark tasks as complete
  - Monitor task statistics (completed, in-progress, not started)

  ### 4. Data Persistence
  - Annotations saved in JSON format
  - LocalStorage-based data persistence
  - Export/Import annotation data
  - Task state management

  ### 5. Undo/Redo Functionality
  - Canvas state history (up to 50 states)
  - Undo/Redo operations for all annotations
  - Non-destructive editing workflow

  ---

## 🚀 Quick Start

### Installation

```bash
cd image-annotation-tool
npm install
```

### Run Development Server

```bash
ng serve
```

Navigate to `http://localhost:4200/`

### Demo Login Credentials

| Username | Role | Tasks |
|----------|------|-------|
| admin | Admin | All |
| annotator1 | Annotator | 3 |
| annotator2 | Annotator | 2 |

**Password**: Any text (demo mode)

## 📁 Project Structure

```
src/app/
├── core/
│   ├── guards/         # Route guards
│   ├── models/         # TypeScript interfaces
│   └── services/       # Business logic services
└── features/
    ├── login/          # Authentication
    ├── dashboard/      # Task overview
    └── canvas-editor/  # Annotation workspace
        ├── toolbar/    # Drawing tools
        └── layer-panel/# Layer management
```

## 🎨 Usage

1. **Login** with demo credentials
2. **Select a task** from dashboard
3. **Choose drawing tool** (Rectangle, Circle, Polygon, Text)
4. **Draw annotations** on the canvas
5. **Manage layers** (create, hide, lock)
6. **Save work** and export JSON

### Keyboard Shortcuts

- `Ctrl+Z`: Undo
- `Ctrl+Y`: Redo
- `Del`: Delete selected

## 🏗️ Architecture

### Services
- **AuthService**: User authentication
- **TaskService**: Task management
- **LayerService**: Layer operations
- **AnnotationService**: Canvas state and export

### Key Technologies
- Angular 16
- Fabric.js 5.x
- TypeScript
- RxJS
- SCSS

## 🧪 Testing

```bash
# Unit tests
ng test

# E2E tests
ng e2e

# Build
ng build --configuration production
```
## 🐛 Troubleshooting

**Fabric.js types**: `npm install @types/fabric --save-dev`

**Module errors**:
```bash
rm -rf node_modules package-lock.json
npm install
```

**Canvas issues**: Check browser console, verify Fabric.js import

## 📄 License

MIT License - This project was created as a comprehensive annotation tool solution.

---

**Generated with Angular CLI v16.1.0**

For Angular CLI help: `ng help` or visit the [Angular CLI Documentation](https://angular.io/cli)

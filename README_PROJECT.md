# Project & Task Management Application

A comprehensive frontend-only project and task management system built with React, TypeScript, and modern web technologies.

## Features

### Core Functionality
- **Project Management**: Create, read, update, and delete projects with date validation
- **Task Management**: Full CRUD operations for tasks with dependency tracking
- **Task Dependencies**: Define task relationships and enforce completion order
- **Role-Based Access Control**: Three user roles (Admin, Project Manager, Team Member) with appropriate permissions
- **Dashboard**: Real-time overview of all projects with metrics and filtering
- **Notifications**: Persistent notification system for assignments, deadlines, and overdue tasks
- **PDF Export**: Generate detailed project reports client-side

### Technical Highlights
- **Separation of Concerns**: Clean architecture with services, hooks, and components
- **Type Safety**: Full TypeScript implementation with strict typing
- **Mock Data**: Simulated backend with async operations and localStorage persistence
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS
- **Best Practices**: Custom hooks, container/presentational pattern, feature modularity

## Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **React Query** - Data fetching and caching
- **Tailwind CSS** - Styling
- **Shadcn UI** - Component library
- **jsPDF** - PDF generation
- **date-fns** - Date utilities
- **uuid** - ID generation
- **Sonner** - Toast notifications

## Getting Started

### Prerequisites
- Node.js 16+ and npm

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd <project-directory>
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

The application will be available at `http://localhost:8080`

### Building for Production
```bash
npm run build
```

## Project Structure

```
src/
├── components/          # Presentational components
│   ├── ui/             # Shadcn UI components
│   ├── AppSidebar.tsx
│   ├── ProjectCard.tsx
│   ├── ProjectForm.tsx
│   ├── TaskCard.tsx
│   ├── TaskForm.tsx
│   └── ...
├── contexts/           # React contexts
│   └── AuthContext.tsx
├── hooks/              # Custom hooks
│   ├── useProjects.ts
│   ├── useTasks.ts
│   ├── useUsers.ts
│   └── useNotifications.ts
├── mocks/              # Mock data
│   └── initialData.ts
├── pages/              # Route components
│   ├── Dashboard.tsx
│   ├── Projects.tsx
│   ├── ProjectDetail.tsx
│   └── Notifications.tsx
├── services/           # Data service layer
│   ├── projectService.ts
│   ├── taskService.ts
│   ├── userService.ts
│   └── notificationService.ts
├── types/              # TypeScript types
│   └── index.ts
├── utils/              # Utility functions
│   ├── dateUtils.ts
│   └── pdfExport.ts
└── App.tsx            # Root component
```

## Usage Guide

### Switching Users (Dev Mode)
Use the user switcher in the sidebar to change between different roles:
- **Sarah Admin** - Full system access
- **Mike Manager** - Can manage projects and assign tasks
- **John/Emma** - Team members with limited permissions

### Creating a Project
1. Navigate to Projects page
2. Click "New Project"
3. Fill in project details (name, description, dates)
4. Dates are validated (start must be before end)

### Managing Tasks
1. Open a project
2. Click "New Task" to create
3. Assign to users (if you have permission)
4. Set dependencies (tasks that must complete first)
5. Update status (blocked if dependencies not met)

### Task Dependencies
- Tasks can depend on other tasks
- Dependent tasks are blocked until prerequisites complete
- Visual indicators show blocked tasks
- Status changes are prevented until dependencies are done

### Notifications
- Automatic notifications for:
  - Task assignments
  - Tasks nearing deadline (< 24 hours)
  - Overdue tasks
- Notifications persist in localStorage
- Click notification to navigate to related task

### Exporting Reports
1. Open Dashboard or Project Detail
2. Click "Export Report" or download icon
3. PDF includes project summary, task breakdowns, and overdue items

## Testing & Validation

### Smoke Test Checklist

✅ **Project Creation**
- [ ] Create project with valid dates
- [ ] Attempt invalid dates (should show error)
- [ ] Verify project appears in list

✅ **Task Management**
- [ ] Create task in project
- [ ] Edit task details
- [ ] Delete task
- [ ] Assign task (as PM/Admin)

✅ **Dependencies**
- [ ] Create task with dependencies
- [ ] Try to start task with incomplete dependencies (should block)
- [ ] Complete dependency, then start dependent task

✅ **Role-Based Access**
- [ ] Switch to Team Member - verify can't assign tasks
- [ ] Switch to Project Manager - verify can assign tasks
- [ ] Switch to Admin - verify full access

✅ **Dashboard & Metrics**
- [ ] Verify task counts are accurate
- [ ] Check progress percentages
- [ ] Filter by overdue tasks

✅ **Notifications**
- [ ] Assign task - verify notification created
- [ ] Check notification bell shows unread count
- [ ] Click notification to navigate
- [ ] Mark as read / delete

✅ **PDF Export**
- [ ] Export project report
- [ ] Verify PDF contains correct data
- [ ] Check formatting

## Architecture Decisions

### Service Layer
All data access goes through service files that simulate async operations. This makes it easy to:
- Replace with real API calls later
- Test components in isolation
- Maintain consistent error handling

### Custom Hooks
Business logic lives in custom hooks (`useProjects`, `useTasks`, etc.) to:
- Keep components focused on presentation
- Enable easy reuse across components
- Simplify testing

### Mock Data Strategy
- Initial data seeded in `initialData.ts`
- Services maintain in-memory state
- Notifications persist to localStorage
- Simulates realistic async behavior with delays

### Validation
- Client-side validation in forms
- Service-level validation for business rules
- Date validation enforced at multiple levels
- Dependency rules checked before status changes


## Future Enhancements

To convert to a full-stack application:
1. Replace service layer with API calls
2. Add real authentication (JWT/OAuth)
3. Implement WebSocket for real-time updates
4. Add file upload for task attachments
5. Integrate email notifications
6. Add calendar view for tasks
7. Implement task comments and activity log
8. Add time tracking functionality

## License

MIT


export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type Status = 'To Do' | 'In Progress' | 'In Review' | 'Done';

export interface User {
  id: string;
  name: string;
  avatarColor: string;
  initials: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  assignee: User | null;
  priority: Priority;
  status: Status;
  startDate: string | null; // ISO Date string
  dueDate: string; // ISO Date string
}

// For live collaboration simulator
export interface ActiveViewer {
  userId: string;
  taskId: string;
}

// Store state interfaces
export interface FilterState {
  status: Status[];
  priority: Priority[];
  assigneeIds: string[];
  dateRange: {
    from: string | null;
    to: string | null;
  };
}

export type ViewType = 'Kanban' | 'List' | 'Timeline';

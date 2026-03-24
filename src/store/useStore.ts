import { create } from 'zustand';
import { Task, User, FilterState, ViewType, ActiveViewer, Status } from '../types';
import { USERS, generateTasks } from '../utils/dataGenerator';

interface AppState {
  tasks: Task[];
  users: User[];
  filters: FilterState;
  view: ViewType;
  activeViewers: ActiveViewer[];
  
  // Actions
  initializeTasks: () => void;
  updateTaskStatus: (taskId: string, newStatus: Status) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  clearFilters: () => void;
  setView: (view: ViewType) => void;
  tickCollaboration: () => void;
}

const initialFilters: FilterState = {
  status: [],
  priority: [],
  assigneeIds: [],
  dateRange: { from: null, to: null }
};

export const useStore = create<AppState>((set, get) => ({
  tasks: [],
  users: USERS,
  filters: initialFilters,
  view: 'Kanban',
  activeViewers: [],

  initializeTasks: () => {
    set({ tasks: generateTasks(500) });
  },

  updateTaskStatus: (taskId, newStatus) => {
    set(state => ({
      tasks: state.tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
    }));
  },

  setFilters: (newFilters) => {
    set(state => ({
      filters: { ...state.filters, ...newFilters }
    }));
  },

  clearFilters: () => {
    set({ filters: initialFilters });
  },

  setView: (view) => {
    set({ view });
  },

  tickCollaboration: () => {
    const { tasks, users } = get();
    if (tasks.length === 0) return;

    // Simulate 2-4 users constantly viewing random tasks
    const numActive = Math.floor(Math.random() * 3) + 2; // 2 to 4
    
    // Pick random users to be active (excluding current user, but we don't have a specific current user, just simulate)
    const shuffledUsers = [...users].sort(() => 0.5 - Math.random());
    const newActiveUsers = shuffledUsers.slice(0, numActive);

    const newViewers: ActiveViewer[] = newActiveUsers.map(user => {
      // Find a random task
      const randomTask = tasks[Math.floor(Math.random() * tasks.length)];
      return {
        userId: user.id,
        taskId: randomTask.id
      };
    });

    set({ activeViewers: newViewers });
  }
}));

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Task {
  task_id: string;
  title: string;
  description?: string;
  deadline: string;
  est_minutes: number;
  priority: string;
  status: string;
  subtasks: any[];
}

interface Activity {
  entry_id: string;
  type: string;
  summary: string;
  timestamp: string;
  place_name?: string;
  tags: string[];
}

interface AppState {
  tasks: Task[];
  activities: Activity[];
  isLoading: boolean;
  setTasks: (tasks: Task[]) => void;
  setActivities: (activities: Activity[]) => void;
  setLoading: (loading: boolean) => void;
  addTask: (task: Task) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  addActivity: (activity: Activity) => void;
}

export const useStore = create<AppState>((set) => ({
  tasks: [],
  activities: [],
  isLoading: false,
  setTasks: (tasks) => set({ tasks }),
  setActivities: (activities) => set({ activities }),
  setLoading: (loading) => set({ isLoading: loading }),
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  updateTask: (taskId, updates) => set((state) => ({
    tasks: state.tasks.map(t => t.task_id === taskId ? { ...t, ...updates } : t)
  })),
  addActivity: (activity) => set((state) => ({ activities: [activity, ...state.activities] })),
}));

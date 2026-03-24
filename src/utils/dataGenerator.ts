import { Task, User, Priority, Status } from '../types';

export const USERS: User[] = [
  { id: 'u1', name: 'Alice Cooper', avatarColor: 'bg-red-500', initials: 'AC' },
  { id: 'u2', name: 'Bob Smith', avatarColor: 'bg-blue-500', initials: 'BS' },
  { id: 'u3', name: 'Charlie Davis', avatarColor: 'bg-green-500', initials: 'CD' },
  { id: 'u4', name: 'Diana Prince', avatarColor: 'bg-purple-500', initials: 'DP' },
  { id: 'u5', name: 'Evan Wright', avatarColor: 'bg-amber-500', initials: 'EW' },
  { id: 'u6', name: 'Fiona Gallagher', avatarColor: 'bg-pink-500', initials: 'FG' }
];

const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];

const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomElement = <T>(arr: T[]): T => arr[randomInt(0, arr.length - 1)];

const generateTitle = (i: number) => {
  const actions = ['Implement', 'Fix', 'Design', 'Review', 'Refactor', 'Test', 'Update', 'Document'];
  const subjects = ['Authentication', 'Dashboard', 'Cache', 'API', 'UI Components', 'Database', 'Scripts', 'Pipeline'];
  return `${randomElement(actions)} ${randomElement(subjects)} for module ${i}`;
};

export const generateTasks = (count: number = 500): Task[] => {
  const tasks: Task[] = [];
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  for (let i = 1; i <= count; i++) {
    const status = i < 100 ? 'Done' : randomElement(STATUSES);
    const priority = randomElement(PRIORITIES);
    const assignee = Math.random() > 0.1 ? randomElement(USERS) : null;
    
    // Generate dates within the current month, or slightly before/after to test edge cases
    const startDay = randomInt(1, 28);
    const hasStartDate = Math.random() > 0.15; // 15% missing start date
    
    let endDay = startDay + randomInt(1, 10);
    // Edge cases: due today, overdue > 7 days
    const edgeCaseRoll = Math.random();
    if (edgeCaseRoll < 0.05) {
      endDay = now.getDate(); // Due today
    } else if (edgeCaseRoll < 0.1) {
      endDay = now.getDate() - randomInt(8, 15); // Overdue > 7 days
    }
    
    const startDateObj = new Date(currentYear, currentMonth, startDay);
    const dueDateObj = new Date(currentYear, currentMonth, endDay);
    
    tasks.push({
      id: `task-${i}`,
      title: generateTitle(i),
      description: `Detailed description for task ${i}.`,
      assignee,
      priority,
      status,
      startDate: hasStartDate ? startDateObj.toISOString() : null,
      dueDate: dueDateObj.toISOString()
    });
  }

  return tasks;
};

import React from 'react';
import { Task } from '../../types';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { useStore } from '../../store/useStore';
import { cn } from '../../utils/cn';
import { Calendar, AlertCircle } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  isDragging: boolean;
  isPlaceholder?: boolean;
  onPointerDown?: (e: React.PointerEvent<HTMLDivElement>, taskId: string) => void;
  style?: React.CSSProperties;
  className?: string;
}

export const TaskCard: React.FC<TaskCardProps> = ({ 
  task, 
  isDragging, 
  isPlaceholder,
  onPointerDown,
  style,
  className
}) => {
  const activeViewers = useStore(state => state.activeViewers);
  
  const taskViewers = activeViewers.filter(v => v.taskId === task.id);
  const users = useStore(state => state.users);
  
  const viewingUsers = taskViewers
    .map(v => users.find(u => u.id === v.userId))
    .filter(Boolean) as typeof users;

  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'Done';
  
  const formatDateOptions: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  const formattedDate = new Date(task.dueDate).toLocaleDateString(undefined, formatDateOptions);
  
  const today = new Date();
  const dueDate = new Date(task.dueDate);
  const isDueToday = dueDate.toDateString() === today.toDateString();
  
  const diffTime = today.getTime() - dueDate.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const isSeverelyOverdue = isOverdue && diffDays > 7 && task.status !== 'Done';

  let dateDisplay = formattedDate;
  if (isDueToday && task.status !== 'Done') dateDisplay = "Due Today";
  if (isSeverelyOverdue) dateDisplay = `${diffDays} days overdue`;

  if (isPlaceholder) {
    return (
      <div 
        className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-100"
        style={style}
      />
    );
  }

  return (
    <div
      onPointerDown={(e) => onPointerDown && onPointerDown(e, task.id)}
      style={style}
      className={cn(
        "group bg-white p-3.5 rounded-lg border border-gray-200 shadow-sm transition-all text-left flex flex-col gap-3 relative cursor-grab hover:border-indigo-300 hover:shadow-md select-none touch-none",
        isDragging && "opacity-60 shadow-xl border-indigo-400 rotate-2 cursor-grabbing z-50",
        className
      )}
    >
      <div className="flex justify-between items-start gap-2">
        <h4 className="text-sm font-semibold text-gray-800 leading-tight">
          {task.title}
        </h4>
      </div>
      
      <div className="flex flex-wrap items-center gap-2 mt-auto">
        <Badge type="priority" value={task.priority} />
        
        <div className={cn(
          "flex items-center text-xs font-medium gap-1 ml-auto",
          isOverdue ? "text-red-600" : "text-gray-500",
          isDueToday && "text-orange-600"
        )}>
          {isOverdue ? <AlertCircle size={14} /> : <Calendar size={14} />}
          <span>{dateDisplay}</span>
        </div>
      </div>
      
      <div className="flex items-center justify-between border-t border-gray-100 pt-2 mt-1">
        <div className="flex items-center -space-x-1">
          {viewingUsers.map((user, i) => (
            i < 3 ? (
              <Avatar 
                key={user.id} 
                initials={user.initials} 
                colorClass={user.avatarColor} 
                size="sm" 
                title={`${user.name} is viewing`}
                className="ring-2 ring-white border-none shadow-sm relative z-10"
              />
            ) : null
          ))}
          {viewingUsers.length > 3 && (
            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-600 ring-2 ring-white shadow-sm relative z-0">
              +{viewingUsers.length - 3}
            </div>
          )}
        </div>
        
        {task.assignee && (
          <Avatar 
            initials={task.assignee.initials} 
            colorClass={task.assignee.avatarColor}
            size="sm"
            title={`Assigned to ${task.assignee.name}`}
          />
        )}
      </div>
    </div>
  );
};

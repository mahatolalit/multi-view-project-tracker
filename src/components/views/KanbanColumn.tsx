import React from 'react';
import { Task, Status } from '../../types';
import { TaskCard } from './TaskCard';
import { cn } from '../../utils/cn';

interface KanbanColumnProps {
  status: Status;
  tasks: Task[];
  draggedTaskId: string | null;
  hoveredStatus: Status | null;
  onPointerDownCard: (e: React.PointerEvent<HTMLDivElement>, taskId: string) => void;
  draggedRectHeight?: number;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  status,
  tasks,
  draggedTaskId,
  hoveredStatus,
  onPointerDownCard,
  draggedRectHeight
}) => {
  const isDragOver = hoveredStatus === status;

  return (
    <div 
      className="flex flex-col h-full bg-gray-100/50 rounded-xl border border-gray-200 w-80 shrink-0 overflow-hidden"
      data-column-status={status}
    >
      <div className="p-3 border-b bg-gray-50 flex items-center justify-between">
        <h3 className="font-semibold text-sm text-gray-700">{status}</h3>
        <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full text-xs font-medium">
          {tasks.length}
        </span>
      </div>
      
      <div
        className={cn(
          "flex-1 overflow-y-auto p-3 flex flex-col gap-3 transition-colors",
          isDragOver ? "bg-indigo-50/70" : "bg-transparent"
        )}
      >
        {tasks.length === 0 && !isDragOver ? (
          <div className="h-24 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-lg text-sm text-gray-400 italic">
            No tasks
          </div>
        ) : (
          tasks.map(task => {
            if (draggedTaskId === task.id) {
              return (
                <TaskCard
                  key={`placeholder-${task.id}`}
                  task={task}
                  isDragging={false}
                  isPlaceholder={true}
                  style={{ height: draggedRectHeight }}
                />
              );
            }
            return (
              <TaskCard
                key={task.id}
                task={task}
                isDragging={false}
                onPointerDown={onPointerDownCard}
              />
            );
          })
        )}
      </div>
    </div>
  );
};

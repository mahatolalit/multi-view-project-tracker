import React, { useMemo } from 'react';
import { useStore } from '../../store/useStore';
import { Priority } from '../../types';
import { Avatar } from '../ui/Avatar';
import { cn } from '../../utils/cn';

const PRIORITY_COLORS: Record<Priority, string> = {
  'Low': 'bg-emerald-400 border-emerald-500',
  'Medium': 'bg-yellow-400 border-yellow-500',
  'High': 'bg-orange-400 border-orange-500',
  'Critical': 'bg-rose-500 border-rose-600 text-white'
};

const DAY_WIDTH = 48; // px width per day
const ROW_HEIGHT = 48; // px height per task row

export const TimelineView: React.FC = () => {
  const allTasks = useStore(state => state.tasks);
  const filters = useStore(state => state.filters);

  // Filter tasks
  const tasks = useMemo(() => {
    return allTasks.filter(task => {
      if (filters.status.length > 0 && !filters.status.includes(task.status)) return false;
      if (filters.priority.length > 0 && !filters.priority.includes(task.priority)) return false;
      if (filters.assigneeIds.length > 0) {
        if (!task.assignee) return false;
        if (!filters.assigneeIds.includes(task.assignee.id)) return false;
      }
      if (filters.dateRange.from && new Date(task.dueDate) < new Date(filters.dateRange.from)) return false;
      if (filters.dateRange.to && new Date(task.dueDate) > new Date(filters.dateRange.to)) return false;
      return true;
    });
  }, [allTasks, filters]);

  // Generate days of the current month
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const monthName = today.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const days = Array.from({ length: daysInMonth }, (_, i) => new Date(currentYear, currentMonth, i + 1));

  // Determine positions for tasks
  return (
    <div className="flex flex-col h-full bg-white relative overflow-hidden">
      
      {/* Month Header fixed */}
      <div className="flex items-center px-6 py-3 border-b border-gray-200 bg-gray-50 shrink-0 sticky top-0 z-20 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700">{monthName}</h3>
      </div>

      <div className="flex-1 overflow-auto relative custom-scrollbar">
        {/* Timeline Grid */}
        <div 
          className="relative inline-block min-w-full"
          style={{ width: `${Math.max(100, (daysInMonth * DAY_WIDTH) + 200)}px`, paddingLeft: '200px' }}
        >
          {/* Day Headers */}
          <div className="flex items-center h-10 border-b border-gray-200 sticky top-0 bg-white z-10 box-border">
            {days.map((day, i) => {
              const isToday = day.getDate() === today.getDate();
              return (
                <div 
                  key={i} 
                  className={cn(
                    "flex flex-col items-center justify-center shrink-0 border-r border-gray-100 box-border h-full",
                    isToday ? "bg-indigo-50" : ""
                  )}
                  style={{ width: DAY_WIDTH }}
                >
                  <span className={cn(
                    "text-[10px] uppercase font-bold",
                    isToday ? "text-indigo-600" : "text-gray-400"
                  )}>{day.toLocaleDateString(undefined, { weekday: 'short' })}</span>
                  <span className={cn(
                    "text-xs font-semibold",
                    isToday ? "text-indigo-700 w-5 h-5 bg-indigo-200 rounded-full flex items-center justify-center -mt-0.5" : "text-gray-700"
                  )}>{day.getDate()}</span>
                </div>
              );
            })}
          </div>

          {/* Today Indicator Line */}
          <div 
            className="absolute top-0 bottom-0 w-px bg-indigo-500 z-10"
            style={{ left: 200 + ((today.getDate() - 1) * DAY_WIDTH) + (DAY_WIDTH / 2) }}
          />

          {/* Task Rows */}
          <div className="relative pt-2 pb-8">
            {tasks.length === 0 ? (
              <div className="p-8 text-center text-gray-500 italic left-0 sticky w-full">No tasks to display in this period</div>
            ) : (
              tasks.map((task) => {
                const dueDate = new Date(task.dueDate);
                const startDate = task.startDate ? new Date(task.startDate) : dueDate; // Fallback to due date if no start
                
                // Only render if it overlaps with the current month (simplification: assume mostly current month mapping)
                // For a robust Gantt, we clamp the bar to the month bounds.
                
                const monthStart = new Date(currentYear, currentMonth, 1);
                const monthEnd = new Date(currentYear, currentMonth, daysInMonth, 23, 59, 59);

                // If task is completely outside the month, skip rendering it or draw it clipped
                if (dueDate < monthStart || startDate > monthEnd) {
                  return null; // out of view
                }

                // Clamp dates to month for visual drawing
                const visualStart = startDate < monthStart ? monthStart : startDate;
                const visualEnd = dueDate > monthEnd ? monthEnd : dueDate;

                const startDayIndex = visualStart.getDate() - 1;
                const endDayIndex = visualEnd.getDate() - 1;

                // Width calculation
                const daySpan = endDayIndex - startDayIndex + 1; // +1 to include end day fully
                const leftPos = startDayIndex * DAY_WIDTH;
                const width = Math.max(daySpan * DAY_WIDTH - 8, 24); // min width for single day marker

                return (
                  <div 
                    key={task.id} 
                    className="relative flex items-center border-b border-gray-50 hover:bg-gray-50 transition-colors group"
                    style={{ height: ROW_HEIGHT }}
                  >
                    {/* Fixed row label area (sticky left) */}
                    <div className="absolute left-0 top-0 bottom-0 w-[200px] bg-white group-hover:bg-gray-50 flex items-center px-4 border-r border-gray-200 z-10 shadow-[1px_0_2px_rgba(0,0,0,0.05)]">
                      <div className="truncate text-sm font-medium text-gray-800 pr-2" title={task.title}>
                        {task.title}
                      </div>
                      {task.assignee && (
                        <div className="ml-auto shrink-0">
                          <Avatar initials={task.assignee.initials} colorClass={task.assignee.avatarColor} size="sm" />
                        </div>
                      )}
                    </div>

                    {/* Timeline Data Area */}
                    <div className="relative h-full w-full" style={{ marginLeft: 0 }}>
                      <div 
                        className={cn(
                          "absolute top-1/2 -translate-y-1/2 h-8 rounded-md border shadow-sm flex items-center px-2 cursor-pointer hover:brightness-110 overflow-hidden",
                          PRIORITY_COLORS[task.priority]
                        )}
                        style={{ 
                          left: leftPos + 4, // +4 for slight margin within the day cell
                          width: width
                        }}
                        title={`${task.title} (${startDate.toLocaleDateString()} - ${dueDate.toLocaleDateString()})`}
                      >
                        <span className="text-xs font-semibold truncate leading-tight w-full pointer-events-none mix-blend-overlay opacity-90 text-black">
                          {task.title}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          
          {/* Vertical grid lines for the background */}
          <div className="absolute top-10 bottom-0 left-[200px] right-0 flex pointer-events-none">
            {days.map((_, i) => (
              <div 
                key={i} 
                className="border-r border-gray-100 box-border h-full shrink-0"
                style={{ width: DAY_WIDTH }}
              />
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};

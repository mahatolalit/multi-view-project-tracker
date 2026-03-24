import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { Status, Priority } from '../../types';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Dropdown } from '../ui/Dropdown';
import { cn } from '../../utils/cn';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

type SortField = 'title' | 'priority' | 'dueDate' | null;
type SortDirection = 'asc' | 'desc';

const ROW_HEIGHT = 64; // fixed height in px for virtual scrolling rows
const BUFFER_ROWS = 5;

const PRIORITY_WEIGHTS: Record<Priority, number> = {
  'Low': 1,
  'Medium': 2,
  'High': 3,
  'Critical': 4
};

const STATUSES: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];

export const ListView: React.FC = () => {
  const allTasks = useStore(state => state.tasks);
  const filters = useStore(state => state.filters);
  const updateTaskStatus = useStore(state => state.updateTaskStatus);

  const [sortField, setSortField] = useState<SortField>(null);
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // 1. Filter tasks
  const filteredTasks = useMemo(() => {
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

  // 2. Sort tasks
  const sortedTasks = useMemo(() => {
    if (!sortField) return filteredTasks;
    return [...filteredTasks].sort((a, b) => {
      let result = 0;
      if (sortField === 'title') {
        result = a.title.localeCompare(b.title);
      } else if (sortField === 'priority') {
        result = PRIORITY_WEIGHTS[a.priority] - PRIORITY_WEIGHTS[b.priority];
      } else if (sortField === 'dueDate') {
        result = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      return sortDir === 'asc' ? result : -result;
    });
  }, [filteredTasks, sortField, sortDir]);

  // 3. Virtual Scrolling Calculations
  useEffect(() => {
    if (containerRef.current) {
      setViewportHeight(containerRef.current.clientHeight);
    }
    const updateHeight = () => {
      if (containerRef.current) setViewportHeight(containerRef.current.clientHeight);
    };
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  const totalHeight = sortedTasks.length * ROW_HEIGHT;
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER_ROWS);
  const endIndex = Math.min(
    sortedTasks.length - 1,
    Math.ceil((scrollTop + viewportHeight) / ROW_HEIGHT) + BUFFER_ROWS
  );

  const visibleTasks = [];
  for (let i = startIndex; i <= endIndex; i++) {
    if (sortedTasks[i]) {
      visibleTasks.push({ item: sortedTasks[i], index: i });
    }
  }

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown size={14} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />;
    return sortDir === 'asc' ? <ArrowUp size={14} className="text-indigo-600" /> : <ArrowDown size={14} className="text-indigo-600" />;
  };

  // If no results
  if (sortedTasks.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-white p-8">
        <div className="text-center max-w-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No tasks found</h3>
          <p className="text-sm text-gray-500 mb-6">Try adjusting your filters to find what you're looking for.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Table Header - Fixed at top */}
      <div className="flex items-center border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600 uppercase tracking-wider sticky top-0 z-10 shadow-sm" style={{ paddingRight: '10px' /* approx scrollbar width */ }}>
        <div 
          className="flex-1 px-6 py-4 flex items-center gap-2 cursor-pointer group hover:bg-gray-100"
          onClick={() => toggleSort('title')}
        >
          Title {renderSortIcon('title')}
        </div>
        <div className="w-48 px-4 py-4">Status</div>
        <div 
          className="w-32 px-4 py-4 flex items-center gap-2 cursor-pointer group hover:bg-gray-100"
          onClick={() => toggleSort('priority')}
        >
          Priority {renderSortIcon('priority')}
        </div>
        <div className="w-48 px-4 py-4">Assignee</div>
        <div 
          className="w-40 px-4 py-4 flex items-center gap-2 cursor-pointer group hover:bg-gray-100"
          onClick={() => toggleSort('dueDate')}
        >
          Due Date {renderSortIcon('dueDate')}
        </div>
      </div>

      {/* Table Body - Virtualized */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto"
        onScroll={handleScroll}
      >
        <div style={{ height: totalHeight, position: 'relative', width: '100%' }}>
          {visibleTasks.map(({ item: task, index }) => {
            const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'Done';
            const today = new Date();
            const dueDate = new Date(task.dueDate);
            const isDueToday = dueDate.toDateString() === today.toDateString();
            const diffTime = today.getTime() - dueDate.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const isSeverelyOverdue = isOverdue && diffDays > 7 && task.status !== 'Done';

            let dateDisplay = new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
            if (isDueToday && task.status !== 'Done') dateDisplay = "Due Today";
            if (isSeverelyOverdue) dateDisplay = `${diffDays} days overdue`;

            return (
              <div 
                key={task.id}
                className="absolute w-full flex items-center border-b border-gray-100 hover:bg-gray-50/80 transition-colors"
                style={{ 
                  height: ROW_HEIGHT,
                  top: index * ROW_HEIGHT,
                }}
              >
                <div className="flex-1 px-6 font-medium text-sm text-gray-900 truncate pr-4">
                  {task.title}
                </div>
                
                <div className="w-48 px-4" onClick={e => e.stopPropagation()}>
                  <Dropdown
                    value={task.status}
                    options={STATUSES}
                    onChange={(newStatus) => updateTaskStatus(task.id, newStatus as Status)}
                    renderValue={(val) => <Badge type="status" value={val as Status} className="border-none bg-transparent px-0" />}
                    className="w-full"
                  />
                </div>
                
                <div className="w-32 px-4">
                  <Badge type="priority" value={task.priority} />
                </div>
                
                <div className="w-48 px-4 flex items-center gap-2">
                  {task.assignee ? (
                    <>
                      <Avatar initials={task.assignee.initials} colorClass={task.assignee.avatarColor} size="sm" />
                      <span className="text-sm text-gray-700 truncate">{task.assignee.name}</span>
                    </>
                  ) : (
                    <span className="text-sm text-gray-400 italic">Unassigned</span>
                  )}
                </div>
                
                <div className={cn(
                  "w-40 px-4 text-sm font-medium",
                  isOverdue ? "text-red-600" : "text-gray-600",
                  isDueToday && "text-orange-600"
                )}>
                  {dateDisplay}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

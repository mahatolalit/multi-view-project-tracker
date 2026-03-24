import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useStore } from '../../store/useStore';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';
import { Status, Task } from '../../types';

interface DragState {
  taskId: string;
  sourceStatus: Status;
  task: Task;
  originX: number; // For snapback
  originY: number;
  pointerOffsetX: number; // Offset of pointer relative to card top-left
  pointerOffsetY: number;
  currentX: number;
  currentY: number;
  hoveredStatus: Status | null;
  elementWidth: number;
  elementHeight: number;
  isSnappingBack: boolean;
}

const STATUSES: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];

export const KanbanView: React.FC = () => {
  const allTasks = useStore(state => state.tasks);
  const filters = useStore(state => state.filters);
  const updateTaskStatus = useStore(state => state.updateTaskStatus);
  
  const [dragState, setDragState] = useState<DragState | null>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const currentPosRef = useRef({ x: 0, y: 0 });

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

  const tasksByStatus = useMemo(() => {
    const acc = {
      'To Do': [] as Task[],
      'In Progress': [] as Task[],
      'In Review': [] as Task[],
      'Done': [] as Task[]
    };
    tasks.forEach(task => {
      acc[task.status].push(task);
    });
    return acc;
  }, [tasks]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, taskId: string) => {
    // Only handle primary clicks/touches
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    
    // Prevent default touch behaviors like scrolling while dragging
    (e.target as Element).releasePointerCapture(e.pointerId);

    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    
    currentPosRef.current = { x: e.clientX, y: e.clientY };
    
    setDragState({
      taskId,
      task,
      sourceStatus: task.status,
      originX: rect.left,
      originY: rect.top,
      pointerOffsetX: e.clientX - rect.left,
      pointerOffsetY: e.clientY - rect.top,
      currentX: e.clientX,
      currentY: e.clientY,
      hoveredStatus: task.status,
      elementWidth: rect.width,
      elementHeight: rect.height,
      isSnappingBack: false
    });
  };

  useEffect(() => {
    if (!dragState || dragState.isSnappingBack) return;

    const handlePointerMove = (e: PointerEvent) => {
      e.preventDefault(); // crucial to prevent scrolling on touch devices during drag
      currentPosRef.current = { x: e.clientX, y: e.clientY };
      
      let newHoveredStatus: Status | null = null;
      
      let target = e.target as HTMLElement | null;
      while (target && target !== document.body && target.hasAttribute) {
        if (target.hasAttribute('data-column-status')) {
          newHoveredStatus = target.getAttribute('data-column-status') as Status;
          break;
        }
        target = target.parentElement as HTMLElement | null;
      }

      setDragState(prev => {
        if (!prev) return null;
        
        if (ghostRef.current && !prev.isSnappingBack) {
          ghostRef.current.style.transform = `translate(${e.clientX - prev.pointerOffsetX}px, ${e.clientY - prev.pointerOffsetY}px)`;
        }

        if (prev.hoveredStatus !== newHoveredStatus) {
          return {
            ...prev,
            currentX: e.clientX,
            currentY: e.clientY,
            hoveredStatus: newHoveredStatus
          };
        }
        return prev;
      });
    };

    const handlePointerUp = () => {
      setDragState(prev => {
        if (!prev) return null;
        
        if (prev.hoveredStatus && prev.hoveredStatus !== prev.sourceStatus) {
          // Successful drop
          updateTaskStatus(prev.taskId, prev.hoveredStatus);
          return null; // End drag
        } else {
          // Snap back
          return { 
            ...prev, 
            currentX: currentPosRef.current.x,
            currentY: currentPosRef.current.y,
            isSnappingBack: true 
          };
        }
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerUp);
    // Also cancel on touchcancel or pointercancel
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragState?.isSnappingBack, updateTaskStatus]);

  useEffect(() => {
    if (dragState?.isSnappingBack) {
      // End snapping back after transition completes (approx 300ms)
      const timer = setTimeout(() => {
        setDragState(null);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [dragState?.isSnappingBack]);

  return (
    <div className="flex h-full p-6 gap-6 overflow-x-auto bg-gray-50/50 touch-pan-x">
      {STATUSES.map(status => (
        <KanbanColumn
          key={status}
          status={status}
          tasks={tasksByStatus[status]}
          draggedTaskId={dragState && !dragState.isSnappingBack ? dragState.taskId : null}
          hoveredStatus={dragState && !dragState.isSnappingBack ? dragState.hoveredStatus : null}
          onPointerDownCard={handlePointerDown}
          draggedRectHeight={dragState?.elementHeight}
        />
      ))}

      {dragState && (
        <div
          ref={ghostRef}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: dragState.elementWidth,
            height: dragState.elementHeight,
            pointerEvents: 'none',
            zIndex: 9999,
            transform: `translate(${
              dragState.isSnappingBack 
                ? dragState.originX 
                : currentPosRef.current.x - dragState.pointerOffsetX
            }px, ${
              dragState.isSnappingBack 
                ? dragState.originY 
                : currentPosRef.current.y - dragState.pointerOffsetY
            }px)`,
            transition: dragState.isSnappingBack ? 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none'
          }}
        >
          <TaskCard 
            task={dragState.task}
            isDragging={true}
            className="m-0 border-indigo-500 shadow-2xl rotate-2 opacity-90"
          />
        </div>
      )}
    </div>
  );
};

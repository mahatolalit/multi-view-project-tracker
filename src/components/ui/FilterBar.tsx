import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { MultiSelect } from './MultiSelect';
import { Status, Priority } from '../../types';
import { USERS } from '../../utils/dataGenerator';
import { Button } from './Button';

const STATUS_OPTS: Status[] = ['To Do', 'In Progress', 'In Review', 'Done'];
const PRIORITY_OPTS: Priority[] = ['Low', 'Medium', 'High', 'Critical'];

export const FilterBar: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useStore(state => state.filters);
  const setFilters = useStore(state => state.setFilters);
  const clearFiltersAction = useStore(state => state.clearFilters);

  // Sync state FROM URL on mount
  useEffect(() => {
    const statusParam = searchParams.get('status');
    const priorityParam = searchParams.get('priority');
    const assigneeParam = searchParams.get('assignee');
    const fromParam = searchParams.get('from');
    const toParam = searchParams.get('to');

    setFilters({
      status: statusParam ? (statusParam.split(',') as Status[]) : [],
      priority: priorityParam ? (priorityParam.split(',') as Priority[]) : [],
      assigneeIds: assigneeParam ? assigneeParam.split(',') : [],
      dateRange: {
        from: fromParam || null,
        to: toParam || null
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only on mount

  // Sync URL FROM state on change
  useEffect(() => {
    const newParams = new URLSearchParams();
    if (filters.status.length > 0) newParams.set('status', filters.status.join(','));
    if (filters.priority.length > 0) newParams.set('priority', filters.priority.join(','));
    if (filters.assigneeIds.length > 0) newParams.set('assignee', filters.assigneeIds.join(','));
    if (filters.dateRange.from) newParams.set('from', filters.dateRange.from);
    if (filters.dateRange.to) newParams.set('to', filters.dateRange.to);

    setSearchParams(newParams, { replace: true });
  }, [filters, setSearchParams]);

  const hasActiveFilters = 
    filters.status.length > 0 || 
    filters.priority.length > 0 || 
    filters.assigneeIds.length > 0 || 
    filters.dateRange.from || 
    filters.dateRange.to;

  return (
    <div className="flex flex-wrap items-center gap-3 p-4 bg-white border-b shadow-sm z-30 relative">
      <h3 className="text-sm font-semibold text-gray-700 mr-2 shrink-0">Filters</h3>
      
      <MultiSelect<Status>
        label="Status"
        options={STATUS_OPTS}
        selected={filters.status}
        onChange={(status) => setFilters({ status })}
      />

      <MultiSelect<Priority>
        label="Priority"
        options={PRIORITY_OPTS}
        selected={filters.priority}
        onChange={(priority) => setFilters({ priority })}
      />

      <MultiSelect<string>
        label="Assignee"
        options={USERS.map(u => u.id)}
        selected={filters.assigneeIds}
        onChange={(assigneeIds) => setFilters({ assigneeIds })}
        renderOption={(id) => USERS.find(u => u.id === id)?.name || id}
      />

      {/* Date Range - simplified native inputs for accessibility and strict requirements */}
      <div className="flex items-center gap-2 border rounded-md px-3 py-1.5 shadow-sm text-sm">
        <label className="text-gray-500">Date Range</label>
        <input 
          type="date"
          className="outline-none bg-transparent"
          value={filters.dateRange.from ? filters.dateRange.from.split('T')[0] : ''}
          onChange={(e) => {
            const date = e.target.value ? new Date(e.target.value).toISOString() : null;
            setFilters({ dateRange: { ...filters.dateRange, from: date } });
          }}
        />
        <span className="text-gray-400">-</span>
        <input 
          type="date"
          className="outline-none bg-transparent"
          value={filters.dateRange.to ? filters.dateRange.to.split('T')[0] : ''}
          onChange={(e) => {
            const date = e.target.value ? new Date(e.target.value).toISOString() : null;
            setFilters({ dateRange: { ...filters.dateRange, to: date } });
          }}
        />
      </div>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearFiltersAction} className="ml-auto text-red-600 hover:text-red-700 hover:bg-red-50">
          Clear Filters
        </Button>
      )}
    </div>
  );
};

import React, { useEffect } from 'react'
import { useStore } from './store/useStore'
import { FilterBar } from './components/ui/FilterBar'
import { TopBar } from './components/TopBar'
import { Button } from './components/ui/Button'
import { LayoutGrid, List, Calendar } from 'lucide-react'
import { KanbanView } from './components/views/KanbanView'
import { ListView } from './components/views/ListView'
import { TimelineView } from './components/views/TimelineView'

function App() {
  const initializeTasks = useStore(state => state.initializeTasks);
  const view = useStore(state => state.view);
  const setView = useStore(state => state.setView);
  const tasks = useStore(state => state.tasks);

  useEffect(() => {
    // Generate data on mount
    initializeTasks();
  }, [initializeTasks]);

  if (tasks.length === 0) return null; // Or a loading spinner

  return (
    <div className="flex flex-col h-screen text-left">
      <TopBar />
      
      <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Engineering Tasks</h2>
          
          <div className="flex bg-gray-100 p-1 rounded-lg">
            <Button 
              variant={view === 'Kanban' ? 'primary' : 'ghost'} 
              size="sm" 
              onClick={() => setView('Kanban')}
              className={view === 'Kanban' ? 'shadow-sm' : 'hover:bg-gray-200'}
            >
              <LayoutGrid size={16} className="mr-2" /> Kanban
            </Button>
            <Button 
              variant={view === 'List' ? 'primary' : 'ghost'} 
              size="sm" 
              onClick={() => setView('List')}
              className={view === 'List' ? 'shadow-sm' : 'hover:bg-gray-200'}
            >
              <List size={16} className="mr-2" /> List
            </Button>
            <Button 
              variant={view === 'Timeline' ? 'primary' : 'ghost'} 
              size="sm" 
              onClick={() => setView('Timeline')}
              className={view === 'Timeline' ? 'shadow-sm' : 'hover:bg-gray-200'}
            >
              <Calendar size={16} className="mr-2" /> Timeline
            </Button>
          </div>
        </div>

        <FilterBar />

        <div className="flex-1 overflow-auto relative">
          {view === 'Kanban' && <KanbanView />}
          {view === 'List' && <ListView />}
          {view === 'Timeline' && <TimelineView />}
        </div>
      </div>
    </div>
  )
}

export default App

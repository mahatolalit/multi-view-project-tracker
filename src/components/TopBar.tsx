import React, { useEffect } from 'react';
import { useStore } from '../store/useStore';
import { USERS } from '../utils/dataGenerator';
import { Avatar } from './ui/Avatar';
import { Users } from 'lucide-react';

export const TopBar: React.FC = () => {
  const activeViewers = useStore(state => state.activeViewers);
  const tickCollaboration = useStore(state => state.tickCollaboration);
  const activeUserCount = activeViewers.length;

  useEffect(() => {
    // Start simulation when the top bar mounts
    tickCollaboration();
    const interval = setInterval(tickCollaboration, 3000); // Simulate users moving every 3 seconds
    return () => clearInterval(interval);
  }, [tickCollaboration]);

  // Derive unique active users
  const uniqueUserIds = Array.from(new Set(activeViewers.map(v => v.userId)));
  const uniqueUsers = uniqueUserIds.map(id => USERS.find(u => u.id === id)).filter(Boolean) as typeof USERS;

  return (
    <div className="flex items-center justify-between px-6 py-3 bg-white border-b sticky top-0 z-40 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
          <Users size={18} />
        </div>
        <div>
          <h1 className="text-lg font-bold text-gray-900 leading-tight">Project Tracker</h1>
          <p className="text-xs text-gray-500 font-medium">Multi-View Dashboard</p>
        </div>
      </div>

      <div className="flex items-center bg-gray-50 px-3 py-1.5 rounded-full border">
        <div className="flex mr-3">
          {uniqueUsers.map(user => (
            <Avatar 
              key={user.id} 
              initials={user.initials} 
              colorClass={user.avatarColor} 
              size="sm" 
              stacked 
              title={user.name} 
            />
          ))}
        </div>
        <span className="text-xs font-semibold text-gray-600">
          {activeUserCount} people are viewing this board
        </span>
      </div>
    </div>
  );
};

import React from 'react';
import { Clock, CheckSquare, FolderGit2, Video, FileText, Scale } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const RecentlyViewedBar: React.FC = () => {
  const { recentlyViewed, openTask, openProject, openMeeting, setCurrentTab } = useApp();

  if (recentlyViewed.length === 0) return null;

  const handleClick = (item: (typeof recentlyViewed)[0]) => {
    switch (item.type) {
      case 'task':
        openTask(item.id);
        break;
      case 'project':
        openProject(item.id);
        break;
      case 'meeting':
        openMeeting(item.id);
        break;
      case 'note':
        setCurrentTab('notes');
        break;
      case 'decision':
        setCurrentTab('decisions');
        break;
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'task':
        return <CheckSquare className="w-3 h-3 text-neutral-400" />;
      case 'project':
        return <FolderGit2 className="w-3 h-3 text-blue-500" />;
      case 'meeting':
        return <Video className="w-3 h-3 text-emerald-500" />;
      case 'note':
        return <FileText className="w-3 h-3 text-amber-500" />;
      case 'decision':
        return <Scale className="w-3 h-3 text-purple-500" />;
      default:
        return <Clock className="w-3 h-3 text-neutral-400" />;
    }
  };

  return (
    <div className="bg-neutral-100/60 dark:bg-neutral-900/60 border-b border-neutral-200/80 dark:border-neutral-800/80 px-4 md:px-6 py-1.5 flex items-center gap-2 overflow-x-auto text-[11px]">
      <div className="flex items-center gap-1 text-neutral-400 shrink-0 font-medium">
        <Clock className="w-3 h-3" />
        <span className="hidden sm:inline">Recent:</span>
      </div>
      <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
        {recentlyViewed.map((item) => (
          <button
            key={`${item.type}-${item.id}`}
            onClick={() => handleClick(item)}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700/80 border border-neutral-200 dark:border-neutral-700/70 text-neutral-700 dark:text-neutral-300 transition-colors shrink-0 max-w-44 truncate"
          >
            {getIcon(item.type)}
            <span className="truncate">{item.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

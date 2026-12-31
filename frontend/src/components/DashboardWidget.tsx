import React from 'react';

interface DashboardWidgetProps {
  id: string;
  type: 'chart' | 'metric' | 'query';
  title: string;
  content: React.ReactNode;
  onRemove: (id: string) => void;
}

export const DashboardWidget: React.FC<DashboardWidgetProps> = ({ id, type, title, content, onRemove }) => {
  return (
    <div className="widget-card p-4 border rounded shadow-sm bg-white h-full flex flex-col">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-bold text-sm">{title}</h3>
        <button 
          onClick={() => onRemove(id)} 
          className="text-gray-400 hover:text-red-500 text-xs"
          aria-label="Remove widget"
        >
          ✕
        </button>
      </div>
      <div className="flex-grow overflow-hidden">
        {content}
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { DashboardWidget } from './DashboardWidget';

interface WidgetConfig {
  id: string;
  type: 'chart' | 'metric' | 'query';
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export const DashboardView: React.FC = () => {
  const [widgets, setWidgets] = useState<WidgetConfig[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('clarify_sql_dashboard');
    if (saved) setWidgets(JSON.parse(saved));
  }, []);

  const saveDashboard = (newWidgets: WidgetConfig[]) => {
    setWidgets(newWidgets);
    localStorage.setItem('clarify_sql_dashboard', JSON.stringify(newWidgets));
  };

  const removeWidget = (id: string) => {
    saveDashboard(widgets.filter(w => w.id !== id));
  };

  return (
    <div className="dashboard-grid p-6 grid grid-cols-12 gap-4">
      {widgets.map((widget) => (
        <div 
          key={widget.id} 
          className="col-span-4"
          style={{ gridColumn: `span ${widget.w}` }}
        >
          <DashboardWidget 
            id={widget.id}
            type={widget.type}
            title={widget.title}
            content={<div>Data for {widget.title}</div>}
            onRemove={removeWidget}
          />
        </div>
      ))}
      {widgets.length === 0 && (
        <div className="col-span-12 text-center py-20 text-gray-500">
          No widgets pinned yet. Pin queries or charts to start your dashboard.
        </div>
      )}
    </div>
  );
};
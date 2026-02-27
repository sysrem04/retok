import React from 'react';

interface PanelHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function PanelHeader({ title, subtitle, actions }: PanelHeaderProps) {
  return (
    <div className="flex items-center justify-between panel-title">
      <div className="flex items-center gap-2">
        <span>{title}</span>
        {subtitle && <span className="text-gray-500 text-[9px] font-normal">{subtitle}</span>}
      </div>
      {actions && <div className="flex items-center gap-1">{actions}</div>}
    </div>
  );
}

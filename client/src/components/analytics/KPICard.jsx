import React from 'react';

const KPICard = ({ title, value, subtitle, icon: Icon, color = 'brand' }) => {
  return (
    <div className="p-3.5 rounded-xl bg-pos-900 border border-pos-700 shadow-pos flex items-center justify-between select-none">
      <div>
        <span className="text-[10px] font-mono uppercase tracking-wider text-pos-400">{title}</span>
        <h3 className="font-mono text-xl font-black text-pos-100 mt-0.5 tracking-tight">{value}</h3>
        {subtitle && <p className="text-[10px] text-pos-400 mt-0.5 font-mono">{subtitle}</p>}
      </div>
      <div className="w-9 h-9 rounded-lg bg-pos-850 border border-pos-700 text-brand-400 flex items-center justify-center flex-shrink-0 shadow-inner">
        <Icon className="w-4 h-4 stroke-[2]" />
      </div>
    </div>
  );
};

export default KPICard;

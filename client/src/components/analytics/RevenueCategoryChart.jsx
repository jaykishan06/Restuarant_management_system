import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#e55a1b', '#0284c7', '#059669', '#7c3aed', '#d97706', '#dc2626'];

const RevenueCategoryChart = ({ data = [] }) => {
  return (
    <div className="p-4 rounded-xl bg-pos-900 border border-pos-700 shadow-pos select-none">
      <div className="mb-3">
        <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-pos-100">Revenue by Department</h4>
        <p className="text-[11px] text-pos-400">Category sales contribution</p>
      </div>

      <div className="h-56 w-full font-mono">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="revenue"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={75}
              paddingAngle={3}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#12141a',
                borderColor: '#2e3442',
                borderRadius: '8px',
                fontSize: '11px',
                fontFamily: 'monospace',
                color: '#fff',
              }}
              formatter={(val) => [`₹${val}`, 'Revenue']}
            />
            <Legend
              verticalAlign="bottom"
              height={32}
              iconType="circle"
              wrapperStyle={{ fontSize: '10px', color: '#94a3b8' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default RevenueCategoryChart;

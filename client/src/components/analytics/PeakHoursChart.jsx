import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const PeakHoursChart = ({ data = [] }) => {
  return (
    <div className="p-4 rounded-xl bg-pos-900 border border-pos-700 shadow-pos select-none">
      <div className="mb-3">
        <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-pos-100">Peak Dining Hours</h4>
        <p className="text-[11px] text-pos-400">Hourly ticket load distribution</p>
      </div>

      <div className="h-56 w-full font-mono">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="orderGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#e55a1b" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#e55a1b" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#232833" />
            <XAxis dataKey="hour" stroke="#687387" fontSize={9} tickLine={false} />
            <YAxis stroke="#687387" fontSize={9} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#12141a',
                borderColor: '#2e3442',
                borderRadius: '8px',
                fontSize: '11px',
                fontFamily: 'monospace',
                color: '#fff',
              }}
              formatter={(val) => [`${val} Tickets`, 'Load']}
            />
            <Area
              type="monotone"
              dataKey="orderCount"
              stroke="#e55a1b"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#orderGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PeakHoursChart;

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const colors = ['#e55a1b', '#d97706', '#b45309', '#059669', '#0284c7', '#7c3aed', '#db2777', '#4b5563'];

const TopItemsChart = ({ data = [] }) => {
  return (
    <div className="p-4 rounded-xl bg-pos-900 border border-pos-700 shadow-pos select-none">
      <div className="mb-3">
        <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-pos-100">Top Dishes by Volume</h4>
        <p className="text-[11px] text-pos-400">Total portions expediting</p>
      </div>

      <div className="h-56 w-full font-mono">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 5, right: 15, left: 30, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#232833" horizontal={false} />
            <XAxis type="number" stroke="#687387" fontSize={9} tickLine={false} />
            <YAxis
              dataKey="name"
              type="category"
              stroke="#94a3b8"
              fontSize={10}
              tickLine={false}
              width={90}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#12141a',
                borderColor: '#2e3442',
                borderRadius: '8px',
                fontSize: '11px',
                fontFamily: 'monospace',
                color: '#fff',
              }}
              formatter={(val, name, props) => [
                `${val} Portions (₹${props.payload.totalRevenue})`,
                'Sold',
              ]}
            />
            <Bar dataKey="quantitySold" radius={[0, 4, 4, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TopItemsChart;

import React, { useState, useEffect } from 'react';
import KPICard from '../components/analytics/KPICard';
import PeakHoursChart from '../components/analytics/PeakHoursChart';
import TopItemsChart from '../components/analytics/TopItemsChart';
import RevenueCategoryChart from '../components/analytics/RevenueCategoryChart';
import api from '../api/axiosInstance';
import { IndianRupee, ShoppingBag, TrendingUp, Users, RefreshCw } from 'lucide-react';

const AnalyticsDashboardPage = () => {
  const [kpis, setKpis] = useState({
    todaysRevenue: 0,
    activeOrders: 0,
    totalOrdersToday: 0,
    completedOrdersToday: 0,
    avgOrderValue: 0,
  });
  const [peakHours, setPeakHours] = useState([]);
  const [topItems, setTopItems] = useState([]);
  const [categoryRevenue, setCategoryRevenue] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [kpiRes, peakRes, topRes, catRes] = await Promise.all([
        api.get('/analytics/kpis'),
        api.get('/analytics/peak-hours'),
        api.get('/analytics/top-items'),
        api.get('/analytics/category-revenue'),
      ]);

      if (kpiRes.data.success) setKpis(kpiRes.data.kpis);
      if (peakRes.data.success) setPeakHours(peakRes.data.peakHours);
      if (topRes.data.success) setTopItems(topRes.data.topItems);
      if (catRes.data.success) setCategoryRevenue(catRes.data.categoryRevenue);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto p-4 bg-pos-950 select-none">
      {/* 1. Header */}
      <div className="flex items-center justify-between pb-3 border-b border-pos-700/80 flex-shrink-0">
        <div>
          <h2 className="text-base font-bold text-pos-100 tracking-tight uppercase">Manager Analytics & Performance</h2>
          <p className="text-[11px] text-pos-400 mt-0.5 font-mono">Real-time revenue, guest volume & sales velocity</p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-pos-900 hover:bg-pos-800 text-pos-300 hover:text-white border border-pos-700 text-xs font-mono font-semibold transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* 2. KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 my-4">
        <KPICard
          title="Today's Revenue"
          value={`₹${kpis.todaysRevenue.toLocaleString('en-IN')}`}
          subtitle={`${kpis.completedOrdersToday} orders settled`}
          icon={IndianRupee}
          color="emerald"
        />
        <KPICard
          title="Active Live Orders"
          value={kpis.activeOrders}
          subtitle="Tickets in kitchen/dining"
          icon={ShoppingBag}
          color="brand"
        />
        <KPICard
          title="Average Order Value"
          value={`₹${kpis.avgOrderValue}`}
          subtitle="Per guest check"
          icon={TrendingUp}
          color="purple"
        />
        <KPICard
          title="Orders Today"
          value={kpis.totalOrdersToday}
          subtitle="Dine-In, Takeaway, Delivery"
          icon={Users}
          color="amber"
        />
      </div>

      {/* 3. Recharts Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pb-6">
        <div className="lg:col-span-2 space-y-4">
          <PeakHoursChart data={peakHours} />
          <TopItemsChart data={topItems} />
        </div>
        <div className="lg:col-span-1">
          <RevenueCategoryChart data={categoryRevenue} />
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboardPage;

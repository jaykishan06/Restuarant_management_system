import React, { useState, useEffect } from 'react';
import TableCard from '../components/floor/TableCard';
import TableActionModal from '../components/floor/TableActionModal';
import TableTransferModal from '../components/floor/TableTransferModal';
import ReservationModal from '../components/floor/ReservationModal';
import { useSocket } from '../context/SocketContext';
import api from '../api/axiosInstance';
import { LayoutGrid, Filter, RefreshCw } from 'lucide-react';

const FloorPlanPage = () => {
  const [tables, setTables] = useState([]);
  const [sectionFilter, setSectionFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  // Modals state
  const [selectedTable, setSelectedTable] = useState(null);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isReservationModalOpen, setIsReservationModalOpen] = useState(false);

  const { socket } = useSocket();

  const fetchTables = async () => {
    try {
      setLoading(true);
      const res = await api.get('/tables');
      if (res.data.success) {
        setTables(res.data.tables);
      }
    } catch (err) {
      console.error('Error fetching tables:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  // Real-time socket event listeners
  useEffect(() => {
    if (!socket) return;

    socket.on('table_status_updated', (data) => {
      setTables((prev) =>
        prev.map((t) => {
          if (t._id === data.tableId) {
            return data.table ? data.table : { ...t, status: data.status };
          }
          return t;
        })
      );
    });

    socket.on('tables_bulk_updated', (updatedTables) => {
      setTables(updatedTables);
    });

    return () => {
      socket.off('table_status_updated');
      socket.off('tables_bulk_updated');
    };
  }, [socket]);

  const sections = ['All', 'Main Dining', 'Patio', 'Bar', 'Private Dining'];

  const filteredTables =
    sectionFilter === 'All'
      ? tables
      : tables.filter((t) => t.section === sectionFilter);

  const counts = {
    available: tables.filter((t) => t.status === 'Available').length,
    occupied: tables.filter((t) => t.status === 'Occupied').length,
    reserved: tables.filter((t) => t.status === 'Reserved').length,
    cleaning: tables.filter((t) => t.status === 'Needs Cleaning').length,
  };

  const handleTableClick = (table) => {
    setSelectedTable(table);
    setIsActionModalOpen(true);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden p-4 bg-pos-950">
      {/* 1. Header & Real-Time Status Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-pos-700/80 flex-shrink-0">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-base font-bold text-pos-100 tracking-tight uppercase">Floor Plan Manager</h2>
            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-pos-850 text-pos-400 border border-pos-700">
              {tables.length} TABLES
            </span>
          </div>
          <p className="text-[11px] text-pos-400 mt-0.5">Real-time occupancy & seating station</p>
        </div>

        {/* Status Indicators */}
        <div className="flex items-center space-x-1.5 overflow-x-auto">
          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-pos-900 border border-pos-700 text-[11px] font-mono text-pos-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Available <strong className="text-white">{counts.available}</strong></span>
          </div>

          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-pos-900 border border-pos-700 text-[11px] font-mono text-pos-300">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            <span>Occupied <strong className="text-white">{counts.occupied}</strong></span>
          </div>

          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-pos-900 border border-pos-700 text-[11px] font-mono text-pos-300">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>Reserved <strong className="text-white">{counts.reserved}</strong></span>
          </div>

          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-pos-900 border border-pos-700 text-[11px] font-mono text-pos-300">
            <span className="w-2 h-2 rounded-full bg-sky-500"></span>
            <span>Cleaning <strong className="text-white">{counts.cleaning}</strong></span>
          </div>

          <button
            onClick={fetchTables}
            title="Refresh Floor"
            className="p-1.5 rounded-lg bg-pos-900 hover:bg-pos-800 text-pos-400 hover:text-white border border-pos-700 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 2. Section Navigation Tabs */}
      <div className="flex items-center space-x-1.5 py-2.5 overflow-x-auto flex-shrink-0">
        <div className="flex items-center space-x-1 bg-pos-900/90 p-1 rounded-lg border border-pos-700/80">
          {sections.map((sec) => (
            <button
              key={sec}
              onClick={() => setSectionFilter(sec)}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition whitespace-nowrap active:translate-y-0.5 ${
                sectionFilter === sec
                  ? 'bg-pos-800 text-pos-100 border border-pos-600/80 shadow-sm'
                  : 'text-pos-400 hover:text-white'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Table Visualizer Grid */}
      <div className="flex-1 overflow-y-auto pr-1 mt-1">
        {filteredTables.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-pos-500 text-xs font-mono">
            No tables found in this section.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pb-6">
            {filteredTables.map((tbl) => (
              <TableCard key={tbl._id} table={tbl} onClick={handleTableClick} />
            ))}
          </div>
        )}
      </div>

      {/* Action Modal */}
      <TableActionModal
        table={selectedTable}
        isOpen={isActionModalOpen}
        onClose={() => setIsActionModalOpen(false)}
        onRefresh={fetchTables}
        onOpenTransfer={(tbl) => {
          setSelectedTable(tbl);
          setIsTransferModalOpen(true);
        }}
        onOpenReservation={(tbl) => {
          setSelectedTable(tbl);
          setIsReservationModalOpen(true);
        }}
      />

      {/* Transfer / Merge Modal */}
      <TableTransferModal
        sourceTable={selectedTable}
        tables={tables}
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        onRefresh={fetchTables}
      />

      {/* Reservation Modal */}
      <ReservationModal
        table={selectedTable}
        isOpen={isReservationModalOpen}
        onClose={() => setIsReservationModalOpen(false)}
        onRefresh={fetchTables}
      />
    </div>
  );
};

export default FloorPlanPage;

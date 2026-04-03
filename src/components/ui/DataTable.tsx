import React, { useState, useMemo } from 'react';
import Card from './Card';
import Input from './Input';
import Button from './Button';
import { Search, ChevronLeft, ChevronRight, ArrowUpDown, Download, Filter } from 'lucide-react';

interface Column<T> {
  header: string;
  accessor: keyof T | ((item: T) => React.ReactNode);
  sortable?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  pageSize?: number;
  searchable?: boolean;
  title?: string;
}

const DataTable = <T extends Record<string, any>>({ 
  data, 
  columns, 
  pageSize = 10,
  searchable = true,
  title 
}: DataTableProps<T>) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<{ key: keyof T; direction: 'asc' | 'desc' } | null>(null);

  const filteredData = useMemo(() => {
    let result = [...data];
    
    // Search
    if (searchTerm) {
      result = result.filter(item => 
        Object.values(item).some(val => 
          String(val).toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }
    
    // Sort
    if (sortConfig) {
      result.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    
    return result;
  }, [data, searchTerm, sortConfig]);

  const totalPages = Math.ceil(filteredData.length / pageSize);
  const paginatedData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (key: keyof T) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {title && <h3 className="text-xl font-bold text-md-on-background italic font-display">{title}</h3>}
        <div className="flex items-center gap-3">
          {searchable && (
            <div className="relative max-w-xs w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-md-outline/40" size={18} />
              <input 
                type="text" 
                placeholder="Search across cluster..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-12 pl-12 pr-6 bg-md-surface-container rounded-2xl border border-md-outline/10 text-xs font-bold focus:ring-4 focus:ring-md-primary/10 transition-all outline-none"
              />
            </div>
          )}
          <Button variant="outline" size="sm" className="rounded-xl border-md-outline/10 bg-white shadow-sm px-4">
            <Filter size={16} className="mr-2" /> Protocols
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl border-md-outline/10 bg-white shadow-sm px-4">
            <Download size={16} className="mr-2" /> Export
          </Button>
        </div>
      </div>

      <Card className="p-0 overflow-hidden border-md-outline/5 shadow-xl bg-white/40 backdrop-blur-sm">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-md-surface-container-low border-b border-md-outline/5 text-[10px] font-black uppercase tracking-[0.2em] text-md-outline/60">
                {columns.map((col, i) => (
                  <th 
                    key={i} 
                    className="py-6 px-8 cursor-default group"
                    onClick={() => col.sortable && typeof col.accessor === 'string' && handleSort(col.accessor as keyof T)}
                  >
                    <div className="flex items-center gap-2">
                       {col.header}
                       {col.sortable && typeof col.accessor === 'string' && (
                         <ArrowUpDown size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-md-primary" />
                       )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-md-outline/5">
              {paginatedData.map((item, i) => (
                <tr key={i} className="group hover:bg-md-primary/5 transition-all duration-300">
                  {columns.map((col, j) => (
                    <td key={j} className="py-5 px-8">
                       <div className="text-sm font-bold text-md-on-background group-hover:text-md-primary transition-colors italic">
                         {typeof col.accessor === 'function' ? col.accessor(item) : item[col.accessor as string]}
                       </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-8 py-6 border-t border-md-outline/5 bg-md-surface-container-low flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-md-outline/40">
              Showing {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filteredData.length)} of {filteredData.length} Dossiers
            </p>
            <div className="flex items-center gap-2">
                <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-10 h-10 p-0 rounded-xl"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                >
                    <ChevronLeft size={18} />
                </Button>
                <div className="flex items-center gap-1 px-4 text-xs font-black">
                   Page <span className="text-md-primary px-2">{currentPage}</span> of {totalPages}
                </div>
                <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-10 h-10 p-0 rounded-xl"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                >
                    <ChevronRight size={18} />
                </Button>
            </div>
        </div>
      </Card>
    </div>
  );
};

export default DataTable;

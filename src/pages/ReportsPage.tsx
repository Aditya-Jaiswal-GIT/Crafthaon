import React from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { FileDown, PieChart, Download } from 'lucide-react';

const ReportsPage: React.FC = () => {
  const reports = [
    { name: 'Monthly Attendance Summary', type: 'System', date: 'March 2026' },
    { name: 'Grade 10-A Progress Results', type: 'Academic', date: 'March 15, 2026' },
    { name: 'Teacher Workload Analytics', type: 'Administrative', date: 'March 28, 2026' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-md-on-background">Institutional Reports</h1>
          <p className="text-md-on-surface-variant">Generate, download, and analyze institutional and academic performance data.</p>
        </div>
        <Button className="mt-4 md:mt-0">
          <PieChart size={18} className="mr-2" />
          Generate New Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card title="Quick Reports">
          <div className="space-y-3">
             <Button variant="outline" className="w-full justify-between">
                <span>Monthly Attendance</span>
                <FileDown size={18} />
             </Button>
             <Button variant="outline" className="w-full justify-between">
                <span>Semester Grades</span>
                <FileDown size={18} />
             </Button>
             <Button variant="outline" className="w-full justify-between">
                <span>Financial Summary</span>
                <FileDown size={18} />
             </Button>
          </div>
        </Card>

        <Card title="Latest Generated" className="lg:col-span-2">
           <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-md-on-surface-variant">
                 <thead className="text-xs text-md-on-background uppercase bg-md-surface-container border-b border-md-surface-variant">
                    <tr>
                       <th className="px-4 py-3">Report Name</th>
                       <th className="px-4 py-3">Type</th>
                       <th className="px-4 py-3">Date</th>
                       <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                 </thead>
                 <tbody>
                    {reports.map((report) => (
                       <tr key={report.name} className="border-b border-md-surface-variant hover:bg-neutral-gray-50 transition-colors">
                          <td className="px-4 py-3 font-medium text-md-on-background">{report.name}</td>
                          <td className="px-4 py-3 text-xs">
                             <span className="px-2 py-1 bg-blue-500/20 text-md-primary rounded-full">{report.type}</span>
                          </td>
                          <td className="px-4 py-3 text-xs">{report.date}</td>
                          <td className="px-4 py-3 text-right">
                             <button className="text-md-primary hover:text-primary-navy">
                                <Download size={18} />
                             </button>
                          </td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </Card>
      </div>
    </div>
  );
};

export default ReportsPage;

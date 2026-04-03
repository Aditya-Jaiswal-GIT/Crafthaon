import React from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Calendar, QrCode, ClipboardList } from 'lucide-react';

const AttendancePage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-md-on-background">Attendance Control</h1>
          <p className="text-md-on-surface-variant">Track and monitor student and staff presence in real-time.</p>
        </div>
        <div className="flex space-x-2 mt-4 md:mt-0">
          <Button variant="outline">
            <QrCode size={18} className="mr-2" />
            Generate QR
          </Button>
          <Button>
            <ClipboardList size={18} className="mr-2" />
            Manual Entry
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title="Quick Stats" className="md:col-span-1">
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-blue-500/10 rounded-[24px]">
              <span className="text-sm font-medium text-md-primary">Present Today</span>
              <span className="text-xl font-bold text-md-on-background">942</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-red-50 rounded-[24px]">
              <span className="text-sm font-medium text-red-500">Absent</span>
              <span className="text-xl font-bold text-red-500">58</span>
            </div>
          </div>
        </Card>

        <Card title="Daily Attendance Flow" className="md:col-span-2">
          <div className="border-2 border-dashed border-md-outline/30 rounded-[24px] bg-md-surface-container flex items-center justify-center p-12">
            <div className="text-center">
              <Calendar size={48} className="mx-auto mb-4 text-md-outline/50" />
              <p className="text-md-outline">Live attendance stream visualization will appear here.</p>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Attendance History">
        <div className="text-center py-12 text-md-outline">
           No attendance history available for the selected period.
        </div>
      </Card>
    </div>
  );
};

export default AttendancePage;

import React from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Calendar, QrCode, ClipboardList, CheckCircle } from 'lucide-react';

const AttendancePage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary-navy">Attendance Control</h1>
          <p className="text-neutral-gray-700">Track and monitor student and staff presence in real-time.</p>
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
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-sm">
              <span className="text-sm font-medium text-primary-blue">Present Today</span>
              <span className="text-xl font-bold text-primary-navy">942</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-red-50 rounded-sm">
              <span className="text-sm font-medium text-error">Absent</span>
              <span className="text-xl font-bold text-error">58</span>
            </div>
          </div>
        </Card>

        <Card title="Daily Attendance Flow" className="md:col-span-2">
          <div className="border-2 border-dashed border-neutral-gray-300 rounded-sm bg-neutral-gray-50 flex items-center justify-center p-12">
            <div className="text-center">
              <Calendar size={48} className="mx-auto mb-4 text-neutral-gray-300" />
              <p className="text-neutral-gray-500">Live attendance stream visualization will appear here.</p>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Attendance History">
        <div className="text-center py-12 text-neutral-gray-500">
           No attendance history available for the selected period.
        </div>
      </Card>
    </div>
  );
};

export default AttendancePage;

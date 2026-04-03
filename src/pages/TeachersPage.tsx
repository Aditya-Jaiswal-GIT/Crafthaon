import React from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { UserSquare2, Search, Filter } from 'lucide-react';

const TeachersPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary-navy">Teacher Management</h1>
          <p className="text-neutral-gray-700">Manage teacher profiles, department heads, and workload.</p>
        </div>
        <Button className="mt-4 md:mt-0">
          <UserSquare2 size={18} className="mr-2" />
          Add New Teacher
        </Button>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-gray-500" size={18} />
            <input 
              type="text" 
              placeholder="Search teachers by name or department..." 
              className="w-full pl-10 pr-4 py-2 border border-neutral-gray-300 rounded-sm focus:ring-2 focus:ring-primary-light focus:outline-none"
            />
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm">
              <Filter size={16} className="mr-2" />
              Filter
            </Button>
          </div>
        </div>

        <div className="border-2 border-dashed border-neutral-gray-300 rounded-sm bg-neutral-gray-50 p-12 text-center">
          <UserSquare2 size={48} className="mx-auto mb-4 text-neutral-gray-300" />
          <h3 className="text-lg font-semibold text-primary-navy">No teachers registered</h3>
          <p className="text-neutral-gray-500 max-w-sm mx-auto mt-1">
            Build your faculty records by adding teachers and assigning them to their respective departments.
          </p>
          <Button variant="primary" className="mt-6">
            Register Teacher
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default TeachersPage;

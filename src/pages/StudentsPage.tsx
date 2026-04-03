import React from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Users, UserPlus, Search, Filter } from 'lucide-react';

const StudentsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-md-on-background">Student Management</h1>
          <p className="text-md-on-surface-variant">Manage student records, enrollment, and academic status.</p>
        </div>
        <Button className="mt-4 md:mt-0">
          <UserPlus size={18} className="mr-2" />
          Add New Student
        </Button>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-md-outline" size={18} />
            <input 
              type="text" 
              placeholder="Search students by name, ID or class..." 
              className="w-full pl-10 pr-4 py-2 border border-md-outline/30 rounded-[24px] focus:ring-2 focus:ring-primary-light focus:outline-none"
            />
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm">
              <Filter size={16} className="mr-2" />
              Filter
            </Button>
            <Button variant="outline" size="sm">
              Export CSV
            </Button>
          </div>
        </div>

        <div className="border-2 border-dashed border-md-outline/30 rounded-[24px] bg-md-surface-container p-12 text-center">
          <Users size={48} className="mx-auto mb-4 text-md-outline/50" />
          <h3 className="text-lg font-semibold text-md-on-background">No students to display</h3>
          <p className="text-md-outline max-w-sm mx-auto mt-1">
            The student management module is ready. Start by adding a student or importing a bulk list.
          </p>
          <Button variant="primary" className="mt-6">
            Begin Setup
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default StudentsPage;

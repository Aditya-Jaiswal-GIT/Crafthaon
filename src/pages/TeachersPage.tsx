import React, { useEffect, useMemo, useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { teachersApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { UserSquare2, Search, Filter, AlertCircle, CheckCircle2, UserPlus } from 'lucide-react';

interface TeacherItem {
  id: string;
  department: string;
  user: {
    name: string;
    email: string;
  };
}

const TeachersPage: React.FC = () => {
  const { user } = useAuth();
  const canManageTeachers = user?.role === 'ADMIN';
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [search, setSearch] = useState('');
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [newTeacher, setNewTeacher] = useState({
    name: '',
    email: '',
    password: '',
    department: '',
  });

  useEffect(() => {
    const loadTeachers = async () => {
      setLoadingTeachers(true);
      setError('');
      try {
        const list = await teachersApi.getAll();
        setTeachers(list as TeacherItem[]);
      } catch (err: any) {
        setError(err.message || 'Failed to load teachers');
      } finally {
        setLoadingTeachers(false);
      }
    };

    loadTeachers();
  }, []);

  const filteredTeachers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return teachers;

    return teachers.filter((teacher) =>
      teacher.user.name.toLowerCase().includes(q)
      || teacher.user.email.toLowerCase().includes(q)
      || teacher.department.toLowerCase().includes(q)
    );
  }, [teachers, search]);

  const handleCreateTeacher = async (event: React.FormEvent) => {
    event.preventDefault();
    setCreating(true);
    setError('');
    setMessage('');

    try {
      await teachersApi.create({
        name: newTeacher.name,
        email: newTeacher.email,
        password: newTeacher.password,
        department: newTeacher.department,
        institutionId: user?.institutionId,
      });

      setMessage('Teacher created successfully');
      setNewTeacher({ name: '', email: '', password: '', department: '' });
      setShowAddForm(false);
      const refreshed = await teachersApi.getAll();
      setTeachers(refreshed as TeacherItem[]);
    } catch (err: any) {
      setError(err.message || 'Failed to create teacher');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-navy">Teacher Management</h1>
          <p className="text-neutral-gray-700">Manage teacher profiles, department heads, and workload.</p>
        </div>
        {canManageTeachers && (
          <Button className="mt-4 md:mt-0" onClick={() => setShowAddForm((prev) => !prev)}>
            <UserPlus size={18} className="mr-2" />
            {showAddForm ? 'Close Teacher Form' : 'Add New Teacher'}
          </Button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {message && (
        <div className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle2 size={16} />
          {message}
        </div>
      )}

      {showAddForm && canManageTeachers && (
        <Card title="Add Teacher">
          <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleCreateTeacher}>
            <Input label="Teacher Name" value={newTeacher.name} onChange={(e) => setNewTeacher((prev) => ({ ...prev, name: e.target.value }))} required />
            <Input label="Department" value={newTeacher.department} onChange={(e) => setNewTeacher((prev) => ({ ...prev, department: e.target.value }))} required />
            <Input label="Email" type="email" value={newTeacher.email} onChange={(e) => setNewTeacher((prev) => ({ ...prev, email: e.target.value }))} required />
            <Input label="Password" type="password" value={newTeacher.password} onChange={(e) => setNewTeacher((prev) => ({ ...prev, password: e.target.value }))} required helperText="Minimum 8 characters recommended" />
            <div className="md:col-span-2 flex justify-end">
              <Button type="submit" isLoading={creating}>
                Create Teacher
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-gray-500" size={18} />
            <input
              type="text"
              placeholder="Search teachers by name or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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

        {loadingTeachers ? (
          <div className="py-10 text-center text-neutral-gray-500">Loading teachers…</div>
        ) : filteredTeachers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredTeachers.map((teacher) => (
              <div key={teacher.id} className="rounded-md border border-neutral-gray-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-primary-navy">{teacher.user.name}</h3>
                    <p className="text-sm text-neutral-gray-500">{teacher.user.email}</p>
                  </div>
                  <div className="rounded-full bg-blue-50 p-2 text-primary-blue">
                    <UserSquare2 size={18} />
                  </div>
                </div>
                <div className="mt-4 text-sm text-neutral-gray-700">
                  <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">{teacher.department}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="border-2 border-dashed border-neutral-gray-300 rounded-sm bg-neutral-gray-50 p-12 text-center">
            <UserSquare2 size={48} className="mx-auto mb-4 text-neutral-gray-300" />
            <h3 className="text-lg font-semibold text-primary-navy">No teachers registered</h3>
            <p className="text-neutral-gray-500 max-w-sm mx-auto mt-1">
              Build your faculty records by adding teachers and assigning them to their respective departments.
            </p>
            {canManageTeachers && (
              <Button variant="primary" className="mt-6" onClick={() => setShowAddForm(true)}>
                Register Teacher
              </Button>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};

export default TeachersPage;

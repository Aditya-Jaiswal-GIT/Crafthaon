import React, { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { addSubject, clearSubjects, getSubjects, removeSubject } from '../utils/subjects';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Plus, Trash2, Search, AlertCircle, CheckCircle2 } from 'lucide-react';

const SubjectsPage: React.FC = () => {
  const { user } = useAuth();
  const canManageSubjects = user?.role === 'ADMIN' || user?.role === 'TEACHER';
  const [subjects, setSubjects] = useState<string[]>([]);
  const [subjectName, setSubjectName] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setSubjects(getSubjects());
  }, []);

  const filteredSubjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return subjects;
    return subjects.filter((subject) => subject.toLowerCase().includes(query));
  }, [subjects, search]);

  const handleAdd = (event: React.FormEvent) => {
    event.preventDefault();
    const next = subjectName.trim();
    if (!next) return;

    setSubjects(addSubject(next));
    setSubjectName('');
    setError('');
    setMessage(`Subject ${next} added.`);
  };

  const handleDelete = (subject: string) => {
    setSubjects(removeSubject(subject));
    setMessage(`Subject ${subject} removed.`);
  };

  const handleReset = () => {
    setSubjects(clearSubjects());
    setMessage('Subject list reset to defaults.');
  };

  if (!canManageSubjects) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-navy">Subject Management</h1>
          <p className="text-neutral-gray-700">Create and maintain the subject list used by grading and reporting.</p>
        </div>
        <Button variant="outline" onClick={handleReset}>
          Reset Defaults
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {message && (
        <div className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <CheckCircle2 size={16} /> {message}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card title="Add Subject" className="xl:col-span-1">
          <form className="space-y-4" onSubmit={handleAdd}>
            <Input
              label="Subject Name"
              placeholder="e.g. Physics"
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              required
            />
            <Button type="submit" className="w-full">
              <Plus size={16} className="mr-2" />
              Add Subject
            </Button>
          </form>
        </Card>

        <Card title="Current Subjects" className="xl:col-span-2">
          <div className="space-y-3 mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-gray-500" size={16} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search subjects"
                className="w-full pl-9 pr-3 py-2 border border-neutral-gray-300 rounded-sm focus:ring-2 focus:ring-primary-light focus:outline-none"
              />
            </div>
            <div className="text-xs text-neutral-gray-500">{filteredSubjects.length} subject(s)</div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredSubjects.map((subject) => (
              <div key={subject} className="rounded-md border border-neutral-gray-200 bg-white p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-blue-50 p-2 text-primary-blue">
                    <BookOpen size={16} />
                  </div>
                  <div>
                    <div className="font-medium text-primary-navy">{subject}</div>
                    <div className="text-xs text-neutral-gray-500">Available in grades</div>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleDelete(subject)}>
                  <Trash2 size={14} className="mr-1.5" />
                  Remove
                </Button>
              </div>
            ))}
            {filteredSubjects.length === 0 && (
              <div className="col-span-full border-2 border-dashed border-neutral-gray-300 rounded-sm bg-neutral-gray-50 p-8 text-center text-neutral-gray-500">
                No subjects found.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default SubjectsPage;

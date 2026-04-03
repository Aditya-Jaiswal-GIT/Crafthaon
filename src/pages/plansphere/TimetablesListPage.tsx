import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  getTimetables, 
  createTimetable, 
  Timetable 
} from '../../services/planSphereApi';
import { Plus, ArrowRight, CalendarRange, X } from 'lucide-react';

const TimetablesListPage: React.FC = () => {
  const navigate = useNavigate();
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form state for new timetable
  const [name, setName] = useState('');
  const [term, setTerm] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const fetchTimetables = async () => {
    try {
      const data = await getTimetables();
      setTimetables(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetables();
  }, []);

  const handleCreateTimetable = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      const newTimetable = await createTimetable({ name, term });
      navigate(`/plansphere/timetables/setup/${newTimetable.id}`);
    } catch (err) {
      console.error("Failed to create timetable:", err);
      setIsCreating(false);
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-md-surface-variant text-md-on-surface-variant">DRAFT</span>;
      case 'in_progress':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-500">IN PROGRESS</span>;
      case 'generated':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-md-secondary-container text-md-on-secondary-container">GENERATED</span>;
      case 'finalized':
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-md-tertiary/20 text-md-tertiary">FINALIZED</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-md-surface-variant text-md-on-surface-variant">{status.toUpperCase()}</span>;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* PAGE HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-md-on-background">Timetables</h1>
          <p className="text-md-on-surface-variant text-sm mt-1">Manage and generate your academic schedules</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)} 
          className="bg-md-primary text-white rounded-full px-6 py-2.5 font-medium flex items-center transition-transform hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Timetable
        </button>
      </div>

      {/* CONTENT CARD */}
      <div className="card bg-md-surface-container rounded-[24px] overflow-hidden border border-md-outline/10 shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-md-primary border-t-transparent" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-md-surface-variant/30">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Name</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Term</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider tooltip" title="Courses/Instructors/Classrooms count">Entities</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Created Date</th>
                  <th className="px-6 py-4 text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-md-outline/10">
                {timetables.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-md-on-surface-variant">
                      <div className="flex flex-col items-center">
                        <CalendarRange className="w-12 h-12 text-md-outline/30 mb-4" />
                        <p className="text-lg font-medium text-md-on-background mb-1">No timetables yet</p>
                        <p className="text-sm">Create your first timetable to get started.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  timetables.map((t) => (
                    <tr key={t.id} className="hover:bg-md-surface-variant/20 transition-colors group">
                      <td className="px-6 py-4 font-bold text-md-on-background">{t.name}</td>
                      <td className="px-6 py-4 text-md-on-surface-variant">{t.term || '-'}</td>
                      <td className="px-6 py-4">{statusBadge(t.status)}</td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2 text-xs font-medium text-md-on-surface-variant">
                          <span className="bg-md-surface-variant/50 px-2 py-0.5 rounded-md" title="Courses">{t.courses_count || 0}</span>
                          <span className="text-md-outline/50">•</span>
                          <span className="bg-md-surface-variant/50 px-2 py-0.5 rounded-md" title="Instructors">{t.instructors_count || 0}</span>
                          <span className="text-md-outline/50">•</span>
                          <span className="bg-md-surface-variant/50 px-2 py-0.5 rounded-md" title="Classrooms">{t.classrooms_count || 0}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-md-on-surface-variant text-sm">
                        {new Date(t.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 flex justify-end">
                        <button 
                          onClick={() => {
                            if (t.status === 'generated' || t.status === 'finalized') {
                              navigate(`/plansphere/timetables/generated/${t.id}`);
                            } else {
                              navigate(`/plansphere/timetables/setup/${t.id}`);
                            }
                          }}
                          className="flex items-center gap-2 text-md-primary hover:text-md-primary/80 font-medium px-4 py-2 rounded-full hover:bg-md-primary/10 transition-colors"
                        >
                          Open <ArrowRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* NEW TIMETABLE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-md-surface-container rounded-[24px] w-full max-w-md shadow-2xl border border-md-outline/10 flex flex-col">
            <div className="p-6 border-b border-md-outline/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-md-on-background">Create New Timetable</h2>
              <button 
                onClick={() => setIsModalOpen(false)} 
                disabled={isCreating}
                className="p-2 rounded-full hover:bg-md-surface-variant text-md-on-surface-variant disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateTimetable} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">
                  Timetable Name <span className="text-md-error">*</span>
                </label>
                <input
                  type="text" required placeholder="e.g. Fall 2026 Core Schedule"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isCreating}
                  className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface disabled:opacity-70"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">
                  Term / Semester Label <span className="text-md-outline/50">(Optional)</span>
                </label>
                <input
                  type="text" placeholder="e.g. Fall 2026"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  disabled={isCreating}
                  className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface disabled:opacity-70"
                />
              </div>
              
              <div className="flex justify-end gap-3 mt-4 border-t border-md-outline/10 pt-6">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  disabled={isCreating}
                  className="border border-md-outline text-md-on-surface rounded-full px-6 py-2.5 font-medium hover:bg-md-surface-variant transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isCreating || !name.trim()}
                  className="bg-md-primary text-white rounded-full px-6 py-2.5 font-medium hover:scale-[1.02] transition-transform disabled:opacity-70 disabled:hover:scale-100 flex items-center"
                >
                  {isCreating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                      Creating...
                    </>
                  ) : (
                    'Create & Continue'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimetablesListPage;

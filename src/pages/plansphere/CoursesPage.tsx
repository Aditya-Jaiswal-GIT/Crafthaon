import React, { useEffect, useState } from 'react';
import { 
  getCourses, 
  createCourse, 
  updateCourse, 
  deleteCourse,
  Course 
} from '../../services/planSphereApi';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const CoursesPage: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState<Partial<Course>>({});
  const [editingId, setEditingId] = useState<number | null>(null);

  const fetchCourses = async () => {
    try {
      const data = await getCourses();
      setCourses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleOpenModal = (course?: Course) => {
    if (course) {
      setFormData(course);
      setEditingId(course.id);
    } else {
      setFormData({});
      setEditingId(null);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({});
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateCourse(editingId, formData);
      } else {
        await createCourse({
          code: formData.code || '',
          name: formData.name || '',
          title: formData.title || '',
          credits: Number(formData.credits) || 0,
          department: formData.department || '',
          semester: Number(formData.semester) || 1
        });
      }
      handleCloseModal();
      setLoading(true);
      await fetchCourses();
    } catch (err) {
      console.error("Failed to save course:", err);
      // In a real app we'd show a toast notification here
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this course?")) {
      try {
        await deleteCourse(id);
        setLoading(true);
        await fetchCourses();
      } catch (err) {
        console.error("Failed to delete course:", err);
      }
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* PAGE HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-md-on-background">Courses</h1>
          <p className="text-md-on-surface-variant text-sm mt-1">Manage global course listings and credit details</p>
        </div>
        <button 
          onClick={() => handleOpenModal()} 
          className="bg-md-primary text-white rounded-full px-6 py-2.5 font-medium flex items-center transition-transform hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Course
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
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Code</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Name</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Credits</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Department</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Semester</th>
                  <th className="px-6 py-4 text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-md-outline/10">
                {courses.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-md-on-surface-variant">
                      No courses found. Add a course to get started.
                    </td>
                  </tr>
                ) : (
                  courses.map((course) => (
                    <tr key={course.id} className="hover:bg-md-surface-variant/20 transition-colors group">
                      <td className="px-6 py-4 font-medium text-md-on-background">{course.code}</td>
                      <td className="px-6 py-4 text-md-on-surface-variant">{course.name}</td>
                      <td className="px-6 py-4 text-md-on-surface-variant">{course.credits}</td>
                      <td className="px-6 py-4 text-md-on-surface-variant">{course.department}</td>
                      <td className="px-6 py-4 text-md-on-surface-variant">{course.semester}</td>
                      <td className="px-6 py-4 flex justify-end gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleOpenModal(course)}
                          className="p-2 text-md-on-surface-variant hover:text-md-primary hover:bg-md-primary/10 rounded-full transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(course.id)}
                          className="p-2 text-md-on-surface-variant hover:text-md-error hover:bg-md-error/10 rounded-full transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-md-surface-container rounded-[24px] w-full max-w-lg shadow-2xl border border-md-outline/10 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-md-outline/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-md-on-background">
                {editingId ? 'Edit Course' : 'Add New Course'}
              </h2>
              <button onClick={handleCloseModal} className="p-2 rounded-full hover:bg-md-surface-variant text-md-on-surface-variant">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Course Code</label>
                  <input
                    type="text" required placeholder="e.g. CS101"
                    value={formData.code || ''}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Credits</label>
                  <input
                    type="number" required min="1" max="10" placeholder="3"
                    value={formData.credits || ''}
                    onChange={(e) => setFormData({...formData, credits: Number(e.target.value)})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Course Name</label>
                <input
                  type="text" required placeholder="Introduction to Computer Science"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Course Title (Optional)</label>
                <input
                  type="text" placeholder="Short title"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Department</label>
                  <input
                    type="text" required placeholder="e.g. Computer Science"
                    value={formData.department || ''}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Semester</label>
                  <input
                    type="number" required min="1" max="12" placeholder="1"
                    value={formData.semester || ''}
                    onChange={(e) => setFormData({...formData, semester: Number(e.target.value)})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  />
                </div>
              </div>
              
              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={handleCloseModal}
                  className="border border-md-outline text-md-on-surface rounded-full px-6 py-2.5 font-medium hover:bg-md-surface-variant transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="bg-md-primary text-white rounded-full px-6 py-2.5 font-medium hover:scale-[1.02] transition-transform"
                >
                  {editingId ? 'Save Changes' : 'Add Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoursesPage;

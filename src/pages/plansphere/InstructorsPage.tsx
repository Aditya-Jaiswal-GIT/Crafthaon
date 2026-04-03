import React, { useEffect, useState } from 'react';
import { 
  getInstructors, 
  createInstructor, 
  updateInstructor, 
  deleteInstructor,
  Instructor 
} from '../../services/planSphereApi';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const InstructorsPage: React.FC = () => {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState<Partial<Instructor>>({ status: 'active' });
  const [editingId, setEditingId] = useState<number | null>(null);

  const fetchInstructors = async () => {
    try {
      const data = await getInstructors();
      setInstructors(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstructors();
  }, []);

  const handleOpenModal = (instructor?: Instructor) => {
    if (instructor) {
      setFormData(instructor);
      setEditingId(instructor.id);
    } else {
      setFormData({ status: 'active' });
      setEditingId(null);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFormData({ status: 'active' });
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateInstructor(editingId, formData);
      } else {
        await createInstructor({
          name: formData.name || '',
          email: formData.email || '',
          phone: formData.phone || '',
          department: formData.department || '',
          designation: formData.designation || '',
          qualification: formData.qualification || '',
          experience: formData.experience || '',
          expertise: formData.expertise || '',
          status: formData.status || 'active'
        });
      }
      handleCloseModal();
      setLoading(true);
      await fetchInstructors();
    } catch (err) {
      console.error("Failed to save instructor:", err);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this instructor?")) {
      try {
        await deleteInstructor(id);
        setLoading(true);
        await fetchInstructors();
      } catch (err) {
        console.error("Failed to delete instructor:", err);
      }
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* PAGE HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-md-on-background">Instructors</h1>
          <p className="text-md-on-surface-variant text-sm mt-1">Manage global faculty members and their details</p>
        </div>
        <button 
          onClick={() => handleOpenModal()} 
          className="bg-md-primary text-white rounded-full px-6 py-2.5 font-medium flex items-center transition-transform hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Instructor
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
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Department</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Designation</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-md-outline/10">
                {instructors.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-md-on-surface-variant">
                      No instructors found. Add an instructor to get started.
                    </td>
                  </tr>
                ) : (
                  instructors.map((instructor) => (
                    <tr key={instructor.id} className="hover:bg-md-surface-variant/20 transition-colors group">
                      <td className="px-6 py-4 font-medium text-md-on-background">
                        <div>{instructor.name}</div>
                        <div className="text-xs text-md-on-surface-variant font-normal">{instructor.email}</div>
                      </td>
                      <td className="px-6 py-4 text-md-on-surface-variant">{instructor.department}</td>
                      <td className="px-6 py-4 text-md-on-surface-variant">{instructor.designation}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          instructor.status === 'active' 
                            ? 'bg-md-secondary-container text-md-on-secondary-container' 
                            : 'bg-md-error-container text-md-on-error-container'
                        }`}>
                          {instructor.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 flex justify-end gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleOpenModal(instructor)}
                          className="p-2 text-md-on-surface-variant hover:text-md-primary hover:bg-md-primary/10 rounded-full transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(instructor.id)}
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
          <div className="bg-md-surface-container rounded-[24px] w-full max-w-2xl shadow-2xl border border-md-outline/10 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-md-outline/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-md-on-background">
                {editingId ? 'Edit Instructor' : 'Add New Instructor'}
              </h2>
              <button onClick={handleCloseModal} className="p-2 rounded-full hover:bg-md-surface-variant text-md-on-surface-variant">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Name</label>
                  <input
                    type="text" required placeholder="Full Name"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Email</label>
                  <input
                    type="email" required placeholder="email@example.com"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Phone (Optional)</label>
                  <input
                    type="text" placeholder="+1234567890"
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Status</label>
                  <select
                    value={formData.status || 'active'}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Department</label>
                  <input
                    type="text" required placeholder="Computer Science"
                    value={formData.department || ''}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Designation</label>
                  <input
                    type="text" required placeholder="Professor"
                    value={formData.designation || ''}
                    onChange={(e) => setFormData({...formData, designation: e.target.value})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Expertise (Comma separated)</label>
                <input
                  type="text" placeholder="Algorithms, Data Structures, AI"
                  value={formData.expertise || ''}
                  onChange={(e) => setFormData({...formData, expertise: e.target.value})}
                  className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Qualification</label>
                  <input
                    type="text" placeholder="Ph.D. in Computer Science"
                    value={formData.qualification || ''}
                    onChange={(e) => setFormData({...formData, qualification: e.target.value})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Experience (Years)</label>
                  <input
                    type="text" placeholder="10 years"
                    value={formData.experience || ''}
                    onChange={(e) => setFormData({...formData, experience: e.target.value})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  />
                </div>
              </div>
              
              <div className="flex justify-end gap-3 mt-4 border-t border-md-outline/10 pt-6">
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
                  {editingId ? 'Save Changes' : 'Add Instructor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstructorsPage;

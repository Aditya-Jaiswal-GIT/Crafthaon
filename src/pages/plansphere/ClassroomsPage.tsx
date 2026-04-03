import React, { useEffect, useState } from 'react';
import { 
  getRooms, 
  createRoom, 
  updateRoom, 
  deleteRoom,
  Room 
} from '../../services/planSphereApi';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const ClassroomsPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState<Partial<Room>>({});
  const [editingId, setEditingId] = useState<number | null>(null);

  const fetchRooms = async () => {
    try {
      const data = await getRooms();
      setRooms(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleOpenModal = (room?: Room) => {
    if (room) {
      setFormData(room);
      setEditingId(room.id);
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
        await updateRoom(editingId, formData);
      } else {
        await createRoom({
          name: formData.name || '',
          capacity: Number(formData.capacity) || 0,
          building: formData.building || '',
          room_type: formData.room_type || 'Lecture Hall',
        });
      }
      handleCloseModal();
      setLoading(true);
      await fetchRooms();
    } catch (err) {
      console.error("Failed to save room:", err);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this classroom?")) {
      try {
        await deleteRoom(id);
        setLoading(true);
        await fetchRooms();
      } catch (err) {
        console.error("Failed to delete room:", err);
      }
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* PAGE HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-md-on-background">Classrooms</h1>
          <p className="text-md-on-surface-variant text-sm mt-1">Manage global physical and virtual classroom spaces</p>
        </div>
        <button 
          onClick={() => handleOpenModal()} 
          className="bg-md-primary text-white rounded-full px-6 py-2.5 font-medium flex items-center transition-transform hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Classroom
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
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Building</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Capacity</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider">Room Type</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-md-outline/10">
                {rooms.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-md-on-surface-variant">
                      No classrooms found. Add a classroom to get started.
                    </td>
                  </tr>
                ) : (
                  rooms.map((room) => (
                    <tr key={room.id} className="hover:bg-md-surface-variant/20 transition-colors group">
                      <td className="px-6 py-4 font-medium text-md-on-background">{room.name}</td>
                      <td className="px-6 py-4 text-md-on-surface-variant">{room.building}</td>
                      <td className="px-6 py-4 text-md-on-surface-variant">{room.capacity}</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-md-surface-variant text-md-on-surface-variant">
                          {room.room_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 flex justify-end gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleOpenModal(room)}
                          className="p-2 text-md-on-surface-variant hover:text-md-primary hover:bg-md-primary/10 rounded-full transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(room.id)}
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
          <div className="bg-md-surface-container rounded-[24px] w-full max-w-md shadow-2xl border border-md-outline/10 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-md-outline/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-md-on-background">
                {editingId ? 'Edit Classroom' : 'Add New Classroom'}
              </h2>
              <button onClick={handleCloseModal} className="p-2 rounded-full hover:bg-md-surface-variant text-md-on-surface-variant">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Room Name / Number</label>
                <input
                  type="text" required placeholder="e.g. Room 101"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Building</label>
                <input
                  type="text" required placeholder="Science Block"
                  value={formData.building || ''}
                  onChange={(e) => setFormData({...formData, building: e.target.value})}
                  className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Capacity</label>
                  <input
                    type="number" required min="1" placeholder="30"
                    value={formData.capacity || ''}
                    onChange={(e) => setFormData({...formData, capacity: Number(e.target.value)})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-md-on-surface-variant uppercase tracking-wider mb-1">Room Type</label>
                  <select
                    value={formData.room_type || 'Lecture Hall'}
                    onChange={(e) => setFormData({...formData, room_type: e.target.value})}
                    className="w-full bg-md-surface-variant rounded-t-xl px-4 pt-5 pb-2 border-b-2 border-md-primary focus:outline-none text-md-on-surface"
                  >
                    <option value="Lecture Hall">Lecture Hall</option>
                    <option value="Lab">Lab</option>
                    <option value="Seminar Room">Seminar Room</option>
                    <option value="Auditorium">Auditorium</option>
                    <option value="Workshop">Workshop</option>
                  </select>
                </div>
              </div>
              
              <div className="pt-4 flex justify-end gap-3 mt-4 border-t border-md-outline/10 pt-6">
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
                  {editingId ? 'Save Changes' : 'Add Classroom'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassroomsPage;

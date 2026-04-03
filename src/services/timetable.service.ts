import api from './api';

export const timetableService = {
  async getTimetableByClass(classId: string, term: string, academicYear: number) {
    const res = await api.get(`/timetable/class/${classId}?term=${term}&academicYear=${academicYear}`);
    return res.data;
  },

  async generateAITimetable(data: { classId: string; term: string; academicYear: number }) {
    const res = await api.post('/timetable/generate-ai', data);
    return res.data;
  },

  async addSlot(timetableId: string, slotData: any) {
    const res = await api.post(`/timetable/${timetableId}/slots`, slotData);
    return res.data;
  },

  async activateTimetable(id: string) {
    const res = await api.put(`/timetable/${id}/activate`);
    return res.data;
  },

  async getMyTimetable() {
    // This is for the teacher's own schedule
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    if (!user || user.role !== 'TEACHER') return { success: false, error: 'Not a teacher' };
    
    // We'll need a way to get teacherId from userId if not in user object
    // For now, let's assume teacherId is in user object or searchable
    const res = await api.get(`/timetable/teacher/${user.id}`);
    return res.data;
  }
};

import api from './api';

export const classesService = {
  async getMyClasses() {
    // For now, let's assume we have a way to fetch classes assigned to a teacher.
    // In the future, we'll use a more specific endpoint.
    const res = await api.get('/classes');
    return res.data;
  },

  async getClassRoster(classId: string) {
    // This would likely be handled by a students endpoint with class filter.
    const res = await api.get(`/students?classId=${classId}`);
    return res.data;
  }
};

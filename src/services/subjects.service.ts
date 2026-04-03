import api from './api';

export const subjectsService = {
  listSubjects: async () => {
    const response = await api.get('/subjects');
    return response.data;
  },
  createSubject: async (data: any) => {
    const response = await api.post('/subjects', data);
    return response.data;
  },
  updateSubject: async (id: string, data: any) => {
    const response = await api.put(`/subjects/${id}`, data);
    return response.data;
  },
  deleteSubject: async (id: string) => {
    const response = await api.delete(`/subjects/${id}`);
    return response.data;
  }
};

import api from './api';

export const gradesService = {
  getGradesByClass: async (classId: string, subjectId: string) => {
    const response = await api.get(`/grades/class/${classId}?subjectId=${subjectId}`);
    return response.data;
  },
  addGrade: async (data: any) => {
    const response = await api.post('/grades', data);
    return response.data;
  },
  uploadExcel: async (formData: FormData) => {
    const response = await api.post('/grades/bulk', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
};

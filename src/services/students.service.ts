import api from './api';

export const studentsService = {
  async getStudents(params?: { classId?: string; search?: string; page?: number; limit?: number }) {
    const res = await api.get('/students', { params });
    return res.data;
  },

  async getStudentById(id: string) {
    const res = await api.get(`/students/${id}`);
    return res.data;
  },

  async createStudent(data: any) {
    const res = await api.post('/students', data);
    return res.data;
  },

  async updateStudent(id: string, data: any) {
    const res = await api.put(`/students/${id}`, data);
    return res.data;
  },

  async deleteStudent(id: string) {
    const res = await api.delete(`/students/${id}`);
    return res.data;
  },

  async bulkUpload(file: File, additionalData: any) {
    const formData = new FormData();
    formData.append('file', file);
    Object.keys(additionalData).forEach(key => {
      formData.append(key, additionalData[key]);
    });
    
    const res = await api.post('/students/bulk', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return res.data;
  },

  async getStudentStats(id: string) {
    // Combined stats for detail view: Attendance, Grades, Fees
    const [attendance, grades, fees] = await Promise.all([
      api.get(`/attendance/student/${id}`),
      api.get(`/grades/student/${id}`),
      api.get(`/fees/student/${id}`)
    ]);

    return {
      success: true,
      data: {
        attendance: attendance.data.data,
        grades: grades.data.data,
        fees: fees.data.data
      }
    };
  }
};

import api from './api';

export const attendanceService = {
  async getAttendanceByClass(classId: string, date: string) {
    const res = await api.get(`/attendance/class/${classId}?date=${date}`);
    return res.data;
  },

  async markAttendance(data: { studentId: string; classId: string; status: string; date: string; notes?: string }) {
    const res = await api.post('/attendance', data);
    return res.data;
  },

  async bulkMarkAttendance(data: { classId: string; date: string; attendance: Array<{ studentId: string; status: string; notes?: string }> }) {
    const res = await api.post('/attendance/bulk', data);
    return res.data;
  },

  async getAttendanceSummary(classId: string) {
    const res = await api.get(`/attendance/summary/${classId}`);
    return res.data;
  },

  async getClassAttendanceHistory(classId: string) {
     const res = await api.get(`/attendance/class/${classId}/history`);
     return res.data;
  },

  async uploadExcel(formData: FormData) {
     const res = await api.post('/attendance/upload', formData, {
         headers: { 'Content-Type': 'multipart/form-data' }
     });
     return res.data;
  }
};

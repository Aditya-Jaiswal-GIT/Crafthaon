import api from './api';

export const reportsService = {
  async downloadStudentReportCard(studentId: string, term: string, academicYear: number) {
    const res = await api.get(`/reports/student/${studentId}?term=${term}&academicYear=${academicYear}`, {
      responseType: 'blob'
    });
    return res.data;
  },

  async bulkDownloadClassReportCards(classId: string, term: string, academicYear: number) {
    const res = await api.get(`/reports/class/${classId}?term=${term}&academicYear=${academicYear}`, {
      responseType: 'blob'
    });
    return res.data;
  },

  async getReportStats(classId: string, term: string, academicYear: number) {
    const res = await api.get(`/reports/stats/class/${classId}?term=${term}&academicYear=${academicYear}`);
    return res.data;
  }
};

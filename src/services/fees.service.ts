import api from './api';

export const feesService = {
  async getStudentFees(studentId: string) {
    const res = await api.get(`/fees/student/${studentId}`);
    return res.data;
  },

  async createFeeRecord(data: any) {
    const res = await api.post('/fees', data);
    return res.data;
  },

  async recordPayment(feeId: string, data: { amount: number; paidDate: string }) {
    const res = await api.put(`/fees/${feeId}/payment`, data);
    return res.data;
  },

  async getOverdueAlerts() {
    const res = await api.get('/fees/overdue');
    return res.data;
  },

  async getFeeSummary(academicYear: number) {
    const res = await api.get(`/fees/summary?academicYear=${academicYear}`);
    return res.data;
  },

  async downloadReceipt(feeId: string) {
    const res = await api.get(`/fees/${feeId}/receipt`, {
      responseType: 'blob'
    });
    return res.data;
  }
};

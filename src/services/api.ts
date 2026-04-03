// Base API URL - proxy configured in vite.config.ts forwards /api to :5000
const API_BASE = '/api';

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('saas_token');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

// --- Auth ---
export const authApi = {
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role?: string;
  }) => request<{ token: string; user: any }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),

  login: (email: string, password: string) =>
    request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getMe: () => request<{ data: any }>('/auth/me'),
};

// --- Students ---
export const studentsApi = {
  getAll: (classId?: string) =>
    request<any[]>(`/students${classId ? `?classId=${classId}` : ''}`),
  getById: (id: string) => request<any>(`/students/${id}`),
  getProfile: (id: string) => request<{
    student: any;
    attendance: { rate: number; totalRecords: number; history: any[] };
    performance: {
      averagePercentage: number;
      gpa: number;
      totalGrades: number;
      grades: any[];
      subjectPerformance: Array<{ subject: string; averageScore: number }>;
    };
  }>(`/students/${id}/profile`),
  create: (payload: any) =>
    request<any>('/students', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: any) =>
    request<any>(`/students/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  delete: (id: string) =>
    request<any>(`/students/${id}`, { method: 'DELETE' }),
  listTranscripts: (id: string) =>
    request<Array<{ name: string; size: number; uploadedAt: string }>>(`/students/${id}/transcripts`),
  uploadTranscript: async (id: string, file: File) => {
    const token = localStorage.getItem('saas_token');
    const formData = new FormData();
    formData.append('transcript', file);

    const res = await fetch(`${API_BASE}/students/${id}/transcripts`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to upload transcript');
    }
    return data;
  },
  downloadTranscript: async (id: string, fileName: string) => {
    const token = localStorage.getItem('saas_token');
    const encoded = encodeURIComponent(fileName);
    const res = await fetch(`${API_BASE}/students/${id}/transcripts/${encoded}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || 'Failed to download transcript');
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  },
};

// --- Teachers ---
export const teachersApi = {
  getAll: () => request<any[]>('/teachers'),
  getById: (id: string) => request<any>(`/teachers/${id}`),
  create: (payload: any) =>
    request<any>('/teachers', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: any) =>
    request<any>(`/teachers/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  delete: (id: string) =>
    request<any>(`/teachers/${id}`, { method: 'DELETE' }),
};

// --- Classes ---
export const classesApi = {
  getAll: (institutionId?: string) =>
    request<any[]>(`/classes${institutionId ? `?institutionId=${institutionId}` : ''}`),
  getById: (id: string) => request<any>(`/classes/${id}`),
  create: (payload: any) =>
    request<any>('/classes', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: any) =>
    request<any>(`/classes/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  delete: (id: string) =>
    request<any>(`/classes/${id}`, { method: 'DELETE' }),
  assignTeacher: (classId: string, teacherId: string) =>
    request<any>(`/classes/${classId}/assign-teacher`, {
      method: 'POST',
      body: JSON.stringify({ teacherId }),
    }),
  assignStudent: (classId: string, studentId: string) =>
    request<any>(`/classes/${classId}/assign-student`, {
      method: 'POST',
      body: JSON.stringify({ studentId }),
    }),
};

// --- Attendance ---
export const attendanceApi = {
  generateQR: (classId: string) =>
    request<{ token: string; classId: string; className: string; expiresIn: number }>(
      `/attendance/qr/${classId}`
    ),

  markAttendance: (payload: { qrToken: string; studentId: string; lat?: number; lng?: number }) =>
    request<{ message: string; attendance: any }>('/attendance', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getByClass: (classId: string, date?: string) =>
    request<{ date: string; marked: any[]; absent: any[] }>(
      `/attendance/class/${classId}${date ? `?date=${date}` : ''}`
    ),

  getByStudent: (studentId: string) =>
    request<any[]>(`/attendance/student/${studentId}`),

  bulkMark: (classId: string, records: { studentId: string; status: string }[], date?: string) =>
    request<{ message: string; count: number }>('/attendance/bulk', {
      method: 'POST',
      body: JSON.stringify({ classId, records, date }),
    }),

  exportCSV: async (classId: string, from?: string, to?: string): Promise<void> => {
    const token = localStorage.getItem('saas_token');
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const res = await fetch(`/api/attendance/export/${classId}?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Export failed');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${classId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },
};

// --- Grades ---
export const gradesApi = {
  bulkSave: (
    classId: string,
    subject: string,
    records: { studentId: string; score: number }[]
  ) =>
    request<{ message: string; count: number; subject: string }>('/grades/bulk', {
      method: 'POST',
      body: JSON.stringify({ classId, subject, records }),
    }),

  getClassAnalytics: (classId: string, subject?: string) =>
    request<{
      classId: string;
      className: string;
      subject: string | null;
      classAveragePercentage: number;
      classAverageGpa: number;
      students: Array<{
        studentId: string;
        name: string;
        email: string;
        rollNumber: string;
        subjectScore: number | null;
        percentage: number;
        gpa: number;
        letterGrade: string;
      }>;
    }>(`/grades/class/${classId}/analytics${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`),

  getStudentGrades: (studentId: string, classId?: string) =>
    request<{
      studentId: string;
      percentage: number;
      gpa: number;
      letterGrade: string;
      grades: any[];
    }>(`/grades/student/${studentId}${classId ? `?classId=${classId}` : ''}`),

  downloadReportCard: async (studentId: string, studentName: string, classId?: string): Promise<void> => {
    const token = localStorage.getItem('saas_token');
    const params = new URLSearchParams();
    if (classId) params.set('classId', classId);

    const res = await fetch(`/api/grades/report-card/${studentId}?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || 'Failed to download report card');
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const sanitized = studentName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    a.download = `report_card_${sanitized}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  },
};

// --- Timetable (AI Scheduling) ---
export const timetableApi = {
  generate: (payload: {
    days?: string[];
    periodsPerDay?: number;
    startHour?: number;
    subjects?: string[];
  }) =>
    request<{
      message: string;
      generatedAt: string;
      settings: {
        days: string[];
        periodsPerDay: number;
        startHour: number;
        subjects: string[];
      };
      analytics: {
        classCount: number;
        teacherCount: number;
        totalSlots: number;
        averageTeacherWorkload: number;
        workloadBalanceScore: number;
      };
      workload: Array<{
        teacherId: string;
        teacherName: string;
        assignedSlots: number;
      }>;
      classSchedules: Array<{
        classId: string;
        className: string;
        homeroomTeacher: string;
        slots: Array<{
          day: string;
          periodNumber: number;
          startTime: string;
          endTime: string;
          subject: string;
          teacherId: string | null;
          teacherName: string;
        }>;
      }>;
    }>('/timetable/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

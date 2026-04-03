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
  create: (payload: any) =>
    request<any>('/students', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: any) =>
    request<any>(`/students/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  delete: (id: string) =>
    request<any>(`/students/${id}`, { method: 'DELETE' }),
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

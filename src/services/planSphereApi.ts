// ============================================================
// PlanSphere API Service Layer
// All requests go to /api/* which Vite proxies to FastAPI :8000
// ============================================================

const BASE = '/api/v1';

// ──────────────────────────────────────
// AUTH HELPERS
// ──────────────────────────────────────
export function getToken(): string | null {
  return localStorage.getItem('ps_token');
}

export function setToken(token: string): void {
  localStorage.setItem('ps_token', token);
}

export function clearToken(): void {
  localStorage.removeItem('ps_token');
}

function authHeaders(): HeadersInit {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers || {}) },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'API error');
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ──────────────────────────────────────
// AUTH
// ──────────────────────────────────────
export interface LoginResponse { access_token: string; token_type: string; }
export const login = (email: string, password: string) =>
  request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

export const register = (email: string, password: string, full_name: string) =>
  request<{ id: number; email: string }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, full_name }),
  });

export const getMe = () => request<{ id: number; email: string; full_name: string }>('/me');

// ──────────────────────────────────────
// COURSES (Global, not timetable-scoped)
// ──────────────────────────────────────
export interface Course {
  id: number; code: string; name: string; title: string;
  credits: number; department: string; semester: number;
}
export const getCourses = () => request<Course[]>('/courses');
export const createCourse = (data: Omit<Course, 'id'>) =>
  request<Course>('/courses', { method: 'POST', body: JSON.stringify(data) });
export const updateCourse = (id: number, data: Partial<Course>) =>
  request<Course>(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteCourse = (id: number) =>
  request<void>(`/courses/${id}`, { method: 'DELETE' });

// ──────────────────────────────────────
// INSTRUCTORS
// ──────────────────────────────────────
export interface Instructor {
  id: number; name: string; email: string; phone: string;
  department: string; designation: string; qualification: string;
  experience: string; expertise: string; status: string;
}
export const getInstructors = () => request<Instructor[]>('/instructors');
export const createInstructor = (data: Omit<Instructor, 'id'>) =>
  request<Instructor>('/instructors', { method: 'POST', body: JSON.stringify(data) });
export const updateInstructor = (id: number, data: Partial<Instructor>) =>
  request<Instructor>(`/instructors/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteInstructor = (id: number) =>
  request<void>(`/instructors/${id}`, { method: 'DELETE' });

// ──────────────────────────────────────
// ROOMS (Classrooms)
// ──────────────────────────────────────
export interface Room {
  id: number; name: string; capacity: number;
  building: string; room_type: string;
}
export const getRooms = () => request<Room[]>('/rooms');
export const createRoom = (data: Omit<Room, 'id'>) =>
  request<Room>('/rooms', { method: 'POST', body: JSON.stringify(data) });
export const updateRoom = (id: number, data: Partial<Room>) =>
  request<Room>(`/rooms/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteRoom = (id: number) =>
  request<void>(`/rooms/${id}`, { method: 'DELETE' });

// ──────────────────────────────────────
// TIMETABLES
// ──────────────────────────────────────
export interface Timetable {
  id: number; name: string; term: string; status: string;
  created_at: string; courses_count: number;
  instructors_count: number; classrooms_count: number;
}
export const getTimetables = () => request<Timetable[]>('/timetables');
export const createTimetable = (data: { name: string; term?: string }) =>
  request<Timetable>('/timetables', { method: 'POST', body: JSON.stringify(data) });
export const getTimetable = (id: number) => request<Timetable>(`/timetables/${id}`);
export const updateTimetable = (id: number, data: Record<string, unknown>) =>
  request<Timetable>(`/timetables/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const getTimetableGeneratedData = (id: number) =>
  request<{ schedule_data: unknown; status: string; }>(`/timetables/${id}/generated-data`);

// Timetable-scoped sub-resources
export const getTimetableCourses = (tid: number) =>
  request<Course[]>(`/timetables/${tid}/courses`);
export const addTimetableCourse = (tid: number, data: Partial<Course>) =>
  request<Course>(`/timetables/${tid}/courses`, { method: 'POST', body: JSON.stringify(data) });
export const getTimetableInstructors = (tid: number) =>
  request<Instructor[]>(`/timetables/${tid}/instructors`);
export const addTimetableInstructor = (tid: number, data: Partial<Instructor>) =>
  request<Instructor>(`/timetables/${tid}/instructors`, { method: 'POST', body: JSON.stringify(data) });
export const getTimetableClassrooms = (tid: number) =>
  request<Room[]>(`/timetables/${tid}/classrooms`);
export const addTimetableClassroom = (tid: number, data: Partial<Room>) =>
  request<Room>(`/timetables/${tid}/classrooms`, { method: 'POST', body: JSON.stringify(data) });

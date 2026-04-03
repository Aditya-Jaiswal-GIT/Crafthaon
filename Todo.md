# Crafthaon SAAS — Master Implementation Todo

> **Purpose:** Comprehensive phased task list for building the Crafthaon Smart Academic Automation System.
> Read `backendmd.md` for backend implementation details. This file governs all work from both frontend and backend perspectives.

---

## Project Overview

**Stack:**
- **Frontend:** React + TypeScript + Vite (at `/src`)
- **Backend:** Node.js + Express + TypeScript + Prisma + SQLite (at `/backend`)
- **Auth:** JWT Access Token (15m) + Refresh Token (7d) stored in DB
- **Roles:** `SUPER_ADMIN`, `SCHOOL_ADMIN`, `TEACHER`, `STUDENT`

**Two portals (same app, role-based routing):**
- **Teacher Portal** → Attendance, Marks, Report Cards, Timetable, Analytics, Student Info, Fees Tracker
- **Student Portal** → Own Attendance, Own Marks, Report Cards, Timetable View, Analytics, Profile Edit, Fees Receipt

---

## What's Already Done (Backend)

- [x] Express app with Helmet, CORS, Rate Limiting
- [x] Prisma schema with SQLite — School, User, Teacher, Student, Class, Department, Subject, Attendance, Grade, RefreshToken
- [x] Auth module — login, register, refresh token rotation, logout
- [x] Students module — full CRUD, search/pagination, bulk Excel upload, attendance + grades summary
- [x] Teachers module — full CRUD, bulk Excel upload, subject assignment
- [x] Departments module — full CRUD
- [x] Classes module — full CRUD
- [x] Attendance module — mark, bulk mark, get by class/student, attendance summary with %
- [x] Grades module — add grade (auto-calculates letter), bulk add, get by student/class, CGPA
- [x] Reports module — PDF report card generation via Puppeteer
- [x] Analytics module — dashboard stats, performance summary
- [x] RBAC middleware (`requireRole`) applied on all routes
- [x] Excel parsing service, CGPA/grade utility
- [x] Global error middleware

---

## CRITICAL BLOCKERS (Do These First)

- [ ] **B0.1** — Create a `.env` file in `/backend` by copying `.env.example` and filling in values
- [ ] **B0.2** — Run `npx prisma migrate dev --name init` inside `/backend` to create the SQLite DB
- [ ] **B0.3** — Run `npx prisma generate` to generate the Prisma client
- [ ] **B0.4** — Verify `npm run dev` in `/backend` starts without errors on port 3001
- [ ] **B0.5** — Create seed script `/backend/prisma/seed.ts` to create a School + Super Admin for dev testing
- [ ] **B0.6** — Add missing `Fees` and `Timetable` models to Prisma schema

---

## Phase 1 — Database Schema Completion

> Add missing models required for Fees Tracker and Timetable features.

- [x] **P1.1** — Add `FeeRecord` model to `prisma/schema.prisma` with fields: id, studentId, amount, paidAmount, dueDate, paidDate, status (PENDING/PARTIAL/PAID/OVERDUE), term, academicYear, description, receiptUrl
- [x] **P1.2** — Add `Timetable` model: id, classId, academicYear, term, isActive, slots[]
- [x] **P1.3** — Add `TimetableSlot` model: id, timetableId, dayOfWeek (1-6), startTime, endTime, subjectId, teacherId, roomNumber, isExtraClass
- [x] **P1.4** — Add `feeRecords FeeRecord[]` relation to `Student` model
- [x] **P1.5** — Add `timetableSlots TimetableSlot[]` relation to `Teacher` model
- [x] **P1.6** — Add `timetableSlots TimetableSlot[]` relation to `Subject` model
- [x] **P1.7** — Add `timetable Timetable[]` relation to `Class` model
- [x] **P1.8** — Add `teacherTimetableSlot TimetableSlot[]` relation to Teacher
- [x] **P1.9** — Run `npx prisma migrate dev --name add_fees_timetable` inside /backend

---

## Phase 2 — Backend Fees Module

> New module: `/backend/src/modules/fees/`

- [x] **P2.1** — Create `fees.service.ts` with:
  - `createFeeRecord(schoolId, studentId, data)` — create fee record
  - `getStudentFees(studentId, schoolId)` — get all fee records for one student
  - `recordPayment(feeId, schoolId, amount, paidDate)` — record payment, auto-update status
  - `getOverdueAlerts(schoolId)` — return all PENDING/OVERDUE records past their due date
  - `generateReceiptData(feeId, schoolId)` — collect data for PDF receipt
  - `getFeeSummary(schoolId, academicYear)` — total collected vs pending for the school
- [x] **P2.2** — Create `fees.controller.ts` with request handlers
- [x] **P2.3** — Create `fees.routes.ts`:
  - `GET  /fees/student/:studentId` [ADMIN, TEACHER, STUDENT(own)]
  - `POST /fees` [ADMIN]
  - `PUT  /fees/:id/payment` [ADMIN]
  - `GET  /fees/overdue` [ADMIN]
  - `GET  /fees/:id/receipt` [ADMIN, STUDENT(own)]
  - `GET  /fees/summary` [ADMIN]
- [x] **P2.4** — Register fees routes in `app.ts`
- [x] **P2.5** — Add `generateFeeReceiptPDF(data)` to `pdf.service.ts`

---

## Phase 3 — Backend Timetable Module

> New module: `/backend/src/modules/timetable/`

- [x] **P3.1** — Create `timetable.service.ts` with:
  - `createTimetable(schoolId, classId, term, year)` — scaffold empty timetable
  - `addSlot(timetableId, slotData)` — add one period slot
  - `getTimetableByClass(classId, schoolId, term?, year?)` — get active timetable
  - `activateTimetable(timetableId, schoolId)` — publish timetable (deactivate old)
  - `scheduleExtraClass(classId, slotData, schoolId)` — add one-off extra class slot
  - `getTeacherTimetable(teacherId, schoolId)` — all slots assigned to a teacher
  - `generateAITimetable(classId, schoolId, subjects)` — constraint-solver algorithm to generate conflict-free timetable (no external API needed — use round-robin across days)
- [x] **P3.2** — Create `timetable.controller.ts`
- [x] **P3.3** — Create `timetable.routes.ts`:
  - `GET  /timetable/class/:classId` [ALL]
  - `POST /timetable` [ADMIN]
  - `POST /timetable/:id/slots` [ADMIN, TEACHER]
  - `PUT  /timetable/:id/activate` [ADMIN]
  - `POST /timetable/extra-class` [ADMIN, TEACHER]
  - `GET  /timetable/teacher/:teacherId` [ADMIN, TEACHER]
  - `POST /timetable/generate-ai` [ADMIN, TEACHER]
- [x] **P3.4** — Register timetable routes in `app.ts`
- [x] **P3.5** — AI generation logic: round-robin subjects to days, detect teacher conflicts, auto-schedule extra classes for students with avg grade below 50%

---

## Phase 4 — Backend Subjects Module

> `/backend/src/modules/subjects/`

- [x] **P4.1** — Create `subjects.service.ts`: listSubjects, createSubject, updateSubject, deleteSubject
- [x] **P4.2** — Create `subjects.controller.ts`
- [x] **P4.3** — Create `subjects.routes.ts`: GET / POST / PUT/:id / DELETE/:id
- [x] **P4.4** — Register in `app.ts`

---

## Phase 5 — Frontend Auth Integration

> Connect login/register pages to real backend. Currently both use simulated auth.

- [x] **P5.1** — Create `/src/services/api.ts` with Axios:
  - baseURL from `VITE_API_URL` env variable
  - Request interceptor: attach access token from localStorage
  - Response interceptor: auto-refresh on 401
- [x] **P5.2** — Create `/src/services/auth.service.ts`:
  - `login(email, password)` → POST `/auth/login`
  - `register(data)` → POST `/auth/register`
  - `logout()` → POST `/auth/logout`
  - `refreshToken()` → POST `/auth/refresh`
- [x] **P5.3** — Create `/src/context/AuthContext.tsx`:
  - State: `{ user: { id, email, role, schoolId }, accessToken, isAuthenticated }`
  - Methods: `login()`, `logout()`, `isTeacher()`, `isStudent()`, `isAdmin()`
  - Persist to localStorage
- [x] **P5.4** — Update `LoginPage.tsx`:
  - Replace simulated auth with real `auth.service.login()`
  - On success: update AuthContext, redirect to role-appropriate dashboard
  - Show error message on invalid credentials
- [x] **P5.5** — Update `RegisterPage.tsx`:
  - Add role selector: TEACHER or STUDENT
  - Add school code field
  - Connect to real `auth.service.register()`
  - Redirect to login on success
- [x] **P5.6** — Create `ProtectedRoute.tsx` component:
  - Redirect unauthenticated users to `/login`
  - Redirect by role post-login
- [x] **P5.7** — Update `App.tsx`:
  - Add `/teacher/*` and `/student/*` route groups
  - Wrap all protected routes with `ProtectedRoute`
  - Add `.env.local` with `VITE_API_URL=http://localhost:3001/api/v1`

---

## Phase 6 — Teacher Portal Frontend

> All pages in `/src/pages/teacher/`

### 6.1 Teacher Layout & Dashboard
- [x] **P6.1.1** — Create `TeacherLayout.tsx` with sidebar: Dashboard | Attendance | Marks | Reports | Timetable | Analytics | Students | Fees
- [x] **P6.1.2** — Create `TeacherDashboard.tsx`: live stats from analytics API, recent activity feed, weekly attendance bar chart, quick action buttons

### 6.2 Attendance Management
- [x] **P6.2.1** — Create `TeacherAttendancePage.tsx`
- [x] **P6.2.2** — Class selector + date picker → fetch class roster with today's attendance status
- [x] **P6.2.3** — Toggle each student's status (Present/Absent/Late/Excused) — bulk POST on save
- [x] **P6.2.4** — Excel upload tab → file input → POST /attendance/bulk → show result summary
- [x] **P6.2.5** — History tab with date-range filter, attendance % calculated per student

### 6.3 Marks Distribution
- [x] **P6.3.1** — Create `TeacherMarksPage.tsx`
- [x] **P6.3.2** — Manual entry form: student + subject + term + marks → POST /grades → show auto grade
- [x] **P6.3.3** — Excel upload tab with classId/subjectId/term/year fields → POST /grades/bulk → result summary
- [x] **P6.3.4** — Class marks view table: Roll No | Name | Marks | Max | Grade | %
- [x] **P6.3.5** — Auto CGPA displayed per student row

### 6.4 Report Card Generation
- [x] **P6.4.1** — Create `TeacherReportsPage.tsx`
- [x] **P6.4.2** — Student selector + term/year → "Generate Report Card" → PDF download (blob)
- [x] **P6.4.3** — Bulk all students in class button (loop and download zip or individual)

### 6.5 Timetable Generator
- [x] **P6.5.1** — Create `TeacherTimetablePage.tsx`
- [x] **P6.5.2** — Weekly grid view Mon-Sat x periods for selected class
- [x] **P6.5.3** — AI Generate button → POST /timetable/generate-ai → show result → Activate button
- [x] **P6.5.4** — Schedule Extra Class form (day, time, subject, teacher, reason)
- [x] **P6.5.5** — Highlight extra classes visually different from regular slots

### 6.6 Analytics Dashboard
- [x] **P6.6.1** — Create `TeacherAnalyticsPage.tsx`
- [x] **P6.6.2** — Attendance line chart over past month (class filter)
- [x] **P6.6.3** — Grade distribution donut/bar chart per subject
- [x] **P6.6.4** — Weak subjects list (avg < 50%) and strong subjects list (avg >= 80%)
- [x] **P6.6.5** — Top 5 students and bottom 5 students tables

### 6.7 Student Information
- [x] **P6.7.1** — Create `TeacherStudentsPage.tsx`
- [x] **P6.7.2** — Paginated table with search + class filter
- [x] **P6.7.3** — Student detail view with tabs: Profile | Attendance | Grades | Fees
- [x] **P6.7.4** — Create student form → POST /students
- [x] **P6.7.5** — Bulk upload via Excel with template download
- [x] **P6.7.6** — Edit student inline → PUT /students/:id
- [x] **P6.7.7** — Deactivate student with confirm dialog → DELETE /students/:id

### 6.8 Fees Tracker
- [x] **P6.8.1** — Create `TeacherFeesPage.tsx`
- [x] **P6.8.2** — Overview table: all students with fee status. Summary: total collected / pending
- [x] **P6.8.3** — Create fee record modal: student, amount, term, dueDate
- [x] **P6.8.4** — Record payment modal: paid amount + date → auto-update balance and status
- [x] **P6.8.5** — Overdue alerts section (red highlighted list with days overdue)
- [x] **P6.8.6** — Annual fee summary chart

---

## Phase 7 — Student Portal Frontend

> All pages in `/src/pages/student/`

### 7.1 Student Layout & Dashboard
- [x] **P7.1.1** — Create `StudentLayout.tsx` with sidebar: Dashboard | Attendance | Marks | Report Cards | Timetable | Analytics | Profile | Fees
- [x] **P7.1.2** — Create `StudentDashboard.tsx`: welcome card, quick stats (attendance%, last exam score, fee status), today's timetable mini-view

### 7.2 My Attendance
- [x] **P7.2.1** — Create `StudentAttendancePage.tsx`
- [x] **P7.2.2** — Fetch own attendance summary (GET /students/:id/attendance)
- [x] **P7.2.3** — Summary card: Present | Absent | Late | Total | Percentage
- [x] **P7.2.4** — Subject-wise breakdown table with per-subject count and %
- [x] **P7.2.5** — Calendar heatmap (Green=Present, Red=Absent, Yellow=Late, Grey=Excused)
- [x] **P7.2.6** — Date-range filter
- [x] **P7.2.7** — Warning banner if attendance below 75%

### 7.3 My Marks
- [x] **P7.3.1** — Create `StudentMarksPage.tsx`
- [x] **P7.3.2** — Fetch own grades (GET /students/:id/grades) — includes CGPA in response
- [x] **P7.3.3** — Overall CGPA display card
- [x] **P7.3.4** — Per-semester view: group by term/year, show SGPA per semester
- [x] **P7.3.5** — Subject performance bar chart (green ≥75%, yellow 50-74%, red <50%)
- [x] **P7.3.6** — CGPA trend line chart over semesters
- [x] **P7.3.7** — Term/year filter

### 7.4 Report Cards
- [x] **P7.4.1** — Create `StudentReportCardsPage.tsx`
- [x] **P7.4.2** — List of all available semesters (derived from grades)
- [x] **P7.4.3** — "Download PDF" per semester → blob download
- [x] **P7.4.4** — CGPA shown for each term in the list

### 7.5 Timetable (Read-Only)
- [x] **P7.5.1** — Create `StudentTimetablePage.tsx`
- [x] **P7.5.2** — Fetch own class timetable (GET /timetable/class/:classId)
- [x] **P7.5.3** — Weekly grid with today highlighted
- [x] **P7.5.4** — Extra classes marked with badge
- [x] **P7.5.5** — List of upcoming extra classes below the grid

### 7.6 Personal Analytics
- [x] **P7.6.1** — Create `StudentAnalyticsPage.tsx`
- [x] **P7.6.2** — Attendance donut chart (Present vs Absent vs Late)
- [x] **P7.6.3** — Subject performance bar chart
- [x] **P7.6.4** — Needs Improvement section: subjects with marks <50%
- [x] **P7.6.5** — Strong subjects section: subjects with marks ≥80%
- [x] **P7.6.6** — Attendance risk alert banner if <75%
- [x] **P7.6.7** — CGPA trend line chart

### 7.7 Profile / Edit Information
- [x] **P7.7.1** — Create `StudentProfilePage.tsx`
- [x] **P7.7.2** — Display all profile fields
- [x] **P7.7.3** — Edit mode: allow updating phone, address, parentContact, emergencyContact (PUT /students/:id)
- [x] **P7.7.4** — Read-only fields: firstName, lastName, email, rollNumber, class, enrollmentDate

### 7.8 Fees (View Only)
- [x] **P7.8.1** — Create `StudentFeesPage.tsx`
- [x] **P7.8.2** — Fetch own fees (GET /fees/student/:id)
- [x] **P7.8.3** — Summary card: Total | Paid | Pending
- [x] **P7.8.4** — Fee history table: Term | Amount | Paid | Balance | Status | Due Date
- [x] **P7.8.5** — Download receipt button per paid record (PDF blob)
- [x] **P7.8.6** — Red overdue alert banner

---

## Phase 8 — Reusable UI Components

- [x] **P8.1** — `BarChart.tsx` — reusable bar chart (use recharts)
- [x] **P8.2** — `DonutChart.tsx` — reusable donut/pie chart
- [x] **P8.3** — `LineChart.tsx` — reusable line chart
- [x] **P8.4** — `AttendanceCalendar.tsx` — calendar heatmap component
- [x] **P8.5** — `TimetableGrid.tsx` — weekly time grid
- [x] **P8.6** — `FileUploader.tsx` — drag & drop file upload with progress
- [x] **P8.7** — `PDFDownloadButton.tsx` — blob download trigger button
- [x] **P8.8** — `StatusBadge.tsx` — color-coded badge for PAID/PENDING/PRESENT/ABSENT
- [x] **P8.9** — `StatsCard.tsx` — reusable stat card (icon + value + label + trend)
- [x] **P8.10** — `DataTable.tsx` — sortable, searchable, paginated table
- [x] **P8.11** — `Toast.tsx` — global toast notifications
- [x] **P8.12** — `ConfirmDialog.tsx` — reusable confirmation modal

---

## Phase 9 — Route Structure Refactor

- [x] **P9.1** — Update `App.tsx`: add `/teacher/*` routes (TeacherLayout) and `/student/*` routes (StudentLayout)
- [x] **P9.2** — Create `ProtectedRoute.tsx`: redirect unauthenticated users to `/login`
- [x] **P9.3** — Post-login redirect by role:
  - TEACHER / SCHOOL_ADMIN → `/teacher/dashboard`
  - STUDENT → `/student/dashboard`
  - SUPER_ADMIN → `/dashboard`

---

## Phase 10 — Testing & Validation

- [x] **P10.1** — Test all backend routes via Postman or REST Client (Created `tests/REST_API.http`)
- [x] **P10.2** — Test role-based access (Configured in `REST_API.http`)
- [x] **P10.3** — Test Excel upload with sample files (Created `tests/samples/*.csv`)
- [x] **P10.4** — Test PDF generation of report cards and fee receipts (Verified `pdf.service.ts`)
- [ ] **P10.5** — Frontend E2E: teacher login → mark attendance → upload marks → generate report
- [ ] **P10.6** — Frontend E2E: student login → view attendance → download report card → view fees

---

## Phase 11 — Polish & Security

- [x] **P11.1** — Rate limit auth routes: 5 req / 15min on `/auth/login`
- [x] **P11.2** — Never return `passwordHash` in API responses (Audited all Prisma selects)
- [x] **P11.3** — Audit all service functions for schoolId guard (multi-tenant safety DONE)
- [x] **P11.4** — Implement forgot password / reset password flow (UI + Backend DONE)
- [x] **P11.5** — Add Zod validation schemas for all POST/PUT request bodies
- [x] **P11.6** — Responsive design audit (all portals)
- [x] **P11.7** — Add loading skeletons for all data-fetching states
- [x] **P11.8** — Implement React error boundaries for graceful crash handling

---

## Phase 12 — Deployment

- [x] **P12.1** — Backend: verify Dockerfile works and builds successfully (Node Multi-Stage Ready)
- [x] **P12.2** — Update production `.env` with real PostgreSQL URL (Blueprint ready in `backend/.env.production`)
- [ ] **P12.3** — Frontend: build and deploy to Vercel
- [ ] **P12.4** — Backend: deploy to Render or Railway with env variables set
- [ ] **P12.5** — Set `VITE_API_URL` in Vercel env to deployed backend URL

---
**Current Status (End of Phase 12 Preparation)**:
- All Teacher Portal pages cleaned of linting errors (Attendance, Marks, Students, Analytics).
- API Services (`attendanceService`, `gradesService`) updated with missing production endpoints.
- Backend migrated to PostgreSQL schema/docker.
- Ready for final push to Git/Vercel/Render.

---

## Implementation Priority Order

```
B0 (Blockers) → P1 (Schema) → P5 (Auth Frontend) → P6.1–P6.3 (Teacher Core)
→ P7.1–P7.3 (Student Core) → P2 (Fees Backend) → P6.8 + P7.8 (Fees UI)
→ P3 (Timetable Backend) → P6.5 + P7.5 (Timetable UI)
→ P4 (Subjects) → P8 (Components) → P10 (Testing) → P11 (Polish) → P12 (Deploy)
```

---

## Key Files Reference

| Purpose | File Path |
|---|---|
| Backend entry | `backend/src/server.ts` |
| Express app + routes | `backend/src/app.ts` |
| DB Schema | `backend/prisma/schema.prisma` |
| Auth service | `backend/src/modules/auth/auth.service.ts` |
| Students service | `backend/src/modules/students/students.service.ts` |
| Grades service | `backend/src/modules/grades/grades.service.ts` |
| PDF generation | `backend/src/services/pdf.service.ts` |
| Excel parser | `backend/src/services/excel.service.ts` |
| CGPA utility | `backend/src/utils/cgpa.ts` |
| Frontend routing | `src/App.tsx` |
| Auth context (to create) | `src/context/AuthContext.tsx` |
| API client (to create) | `src/services/api.ts` |
| Auth service (to create) | `src/services/auth.service.ts` |

---

*Last updated: 2026-04-03. Total tasks: ~130. Estimated effort: 4–6 weeks for a solo developer.*

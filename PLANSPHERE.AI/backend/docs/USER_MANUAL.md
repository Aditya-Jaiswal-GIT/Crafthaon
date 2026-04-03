# 📘 PlanSphere User Manual

This manual provides comprehensive instructions on using the PlanSphere application, including the AI Timetable Generator and the Timetable Wizard.

---

## 📅 Timetable Wizard & Integration

The 4-step wizard allows you to create and configure timetables from scratch.

### User Journey
1. **Dashboard** → Click "Create New Timetable"
2. **4-Step Wizard** → Configure structure, timings, and data
3. **Generate** → Finalize and view the result

### Step-by-Step Guide

#### Step 1: Structure
- Define working days (e.g., Mon-Fri)
- Set number of periods per day
- Configure breaks (lunch, short breaks)

#### Step 2: Timings
- Set start time (e.g., 9:00 AM)
- Set period duration (e.g., 60 mins)
- Configure break durations

#### Step 3: Core Data
- **Subjects**: Add course codes, titles, credits
- **Instructors**: Add teachers with their expertise
- **Classrooms**: Add rooms with capacity and type

#### Step 4: Finalize
- Review your configuration summary
- Click **"Generate Timetable"**

### Viewing the Timetable
Once generated, you'll see a beautiful grid view with:
- Color-coded cells (Theory/Lab/Break)
- Subject, Instructor, and Room details in each cell
- Export options (PDF, CSV, PNG)
- Edit and Share buttons

---

## ✨ AI Timetable Generator

The AI-powered generator uses the Grok API to intelligently schedule classes based on constraints.

### How It Works

1. **Select Class**: Choose Degree → Branch → Semester
2. **Fetch Data**: System gets courses, instructors, and rooms
3. **Generate**: Click "✨ Auto-Generate Timetable"
4. **AI Processing**: The system sends data to Grok AI with constraints (no overlaps, workload balance, etc.)
5. **Result**: A fully scheduled timetable appears in seconds

### Features

- **Visual Grid**: Drag and drop lectures to reschedule
- **Smart Conflict Detection**: Prevents double-booking instructors
- **Click-to-Edit**: Click any cell to manually change subject/instructor
- **Drag & Drop**: Easily move slots around

### Usage Example

1. Navigate to "Timetable Generator"
2. Select **B.Tech** → **CSE** → **Semester 3**
3. Click **Auto-Generate**
4. Wait for the AI to process
5. Review the generated schedule
6. Drag and drop to fine-tune if needed
7. Click **Save Timetable**

---

## 🎨 Interface Features

- **Dashboard**: Overview of all your timetables
- **Class Selector**: Filter views by class
- **Export**: Download your schedule as PDF or Image
- **Responsive Design**: Works on mobile, tablet, and desktop

### Color Coding
- **Blue**: Theory Classes
- **Green**: Lab Sessions
- **Yellow**: Breaks
- **Gray**: Free Slots

---

## ❓ Common Questions

**Q: Can I edit a timetable after generating it?**
A: Yes, use the "Edit" button on the timetable view or drag-and-drop in the generator.

**Q: What if the AI fails?**
A: The system has a rule-based fallback algorithm that will generate a valid timetable even without the AI.

**Q: How do I add more instructors?**
A: Go back to the Wizard (Edit mode) or use the "Instructors" module in the dashboard.

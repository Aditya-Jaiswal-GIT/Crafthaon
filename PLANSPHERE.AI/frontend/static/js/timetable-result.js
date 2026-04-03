/**
 * Timetable Result Logic
 * Fetches data and renders a colorful academic schedule
 */

document.addEventListener('DOMContentLoaded', () => {
    // Extract ID from URL path: /timetable/generated/<id>
    const pathParts = window.location.pathname.split('/');
    const timetableId = pathParts[pathParts.length - 1];

    if (!timetableId || isNaN(timetableId)) {
        alert('Invalid Timetable ID');
        return;
    }

    fetchTimetableData(timetableId);
});

async function fetchTimetableData(id) {
    try {
        const response = await fetch(`/v1/timetables/${id}/generated`);
        if (!response.ok) throw new Error('Failed to load data');
        
        const data = await response.json();
        renderTimetable(data);
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('timetable-grid').innerHTML = `
            <div class="text-center py-20 text-red-500">
                <span class="material-symbols-outlined text-5xl mb-2">error</span>
                <p>Failed to load timetable data.</p>
            </div>
        `;
    }
}

function renderTimetable(data) {
    const { timetable, schedule } = data;
    
    // Update Header
    document.getElementById('timetable-title').textContent = timetable.name;
    document.getElementById('timetable-term').textContent = timetable.term || 'Academic Schedule';

    // Grid Config
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const periods = timetable.periods_per_day || 8;
    const breakAfter = 4; // Hardcoded break for now

    const container = document.getElementById('timetable-grid');
    container.innerHTML = ''; // Clear loading

    // Create Table
    const table = document.createElement('table');
    table.className = 'w-full';

    // Header Row
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    
    // Time Header
    headerRow.appendChild(createHeaderCell('Time', 'w-24 text-left pl-4'));
    
    // Day Headers
    days.forEach(day => {
        headerRow.appendChild(createHeaderCell(day, 'text-center'));
    });
    
    thead.appendChild(headerRow);
    table.appendChild(thead);

    // Body
    const tbody = document.createElement('tbody');
    let startTime = 8; // Start at 8:00 AM

    for (let p = 1; p <= periods; p++) {
        // Break Row
        if (p === breakAfter + 1) {
            const breakRow = document.createElement('tr');
            const cell = document.createElement('td');
            cell.colSpan = days.length + 1;
            cell.className = 'bg-slate-50 text-center py-3 text-sm font-medium text-slate-400 tracking-widest uppercase border-y border-slate-100';
            cell.textContent = 'Lunch Break';
            breakRow.appendChild(cell);
            tbody.appendChild(breakRow);
        }

        const row = document.createElement('tr');
        
        // Time Cell
        const timeCell = document.createElement('td');
        timeCell.className = 'p-4 border-b border-slate-100 text-sm font-medium text-slate-400 whitespace-nowrap align-middle';
        timeCell.textContent = `${startTime}:00 - ${startTime}:50`;
        row.appendChild(timeCell);
        startTime++;

        // Day Cells
        days.forEach(day => {
            const cell = document.createElement('td');
            cell.className = 'p-2 border-b border-l border-slate-100 align-top h-32 w-48 hover:bg-slate-50/50 transition-colors';
            
            // Find slot data
            if (schedule[day] && schedule[day][p]) {
                const slot = schedule[day][p];
                cell.appendChild(createClassCard(slot));
            }
            
            row.appendChild(cell);
        });

        tbody.appendChild(row);
    }

    table.appendChild(tbody);
    container.appendChild(table);
}

function createHeaderCell(text, extraClasses = '') {
    const th = document.createElement('th');
    th.className = `p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b-2 border-slate-100 ${extraClasses}`;
    th.textContent = text;
    return th;
}

function createClassCard(slot) {
    const card = document.createElement('div');
    const colorClass = getColorForSubject(slot.subject);
    
    card.className = `class-card h-full w-full rounded-xl p-3 flex flex-col justify-between shadow-sm border ${colorClass} cursor-default transition-transform hover:scale-[1.02]`;
    
    // Subject
    const subject = document.createElement('div');
    subject.className = 'font-bold text-sm leading-tight mb-2';
    subject.textContent = slot.subject;
    
    // Details
    const details = document.createElement('div');
    details.className = 'flex flex-col gap-1';
    
    details.innerHTML = `
        <div class="flex items-center gap-1.5 text-xs opacity-90 font-medium">
            <span class="material-symbols-outlined text-[14px]">person</span>
            <span class="truncate">${slot.teacher}</span>
        </div>
        <div class="flex items-center gap-1.5 text-xs opacity-75">
            <span class="material-symbols-outlined text-[14px]">location_on</span>
            <span>${slot.room}</span>
        </div>
    `;
    
    card.appendChild(subject);
    card.appendChild(details);
    return card;
}

// Pastel Color Palette
const colors = [
    'bg-blue-50 border-blue-100 text-blue-900',
    'bg-emerald-50 border-emerald-100 text-emerald-900',
    'bg-violet-50 border-violet-100 text-violet-900',
    'bg-amber-50 border-amber-100 text-amber-900',
    'bg-rose-50 border-rose-100 text-rose-900',
    'bg-cyan-50 border-cyan-100 text-cyan-900',
    'bg-fuchsia-50 border-fuchsia-100 text-fuchsia-900',
    'bg-lime-50 border-lime-100 text-lime-900'
];

const subjectColorMap = {};
let colorIndex = 0;

function getColorForSubject(subject) {
    if (!subjectColorMap[subject]) {
        subjectColorMap[subject] = colors[colorIndex % colors.length];
        colorIndex++;
    }
    return subjectColorMap[subject];
}

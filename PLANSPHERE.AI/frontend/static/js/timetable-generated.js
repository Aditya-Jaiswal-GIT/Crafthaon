// Timetable Generated Page - Shows algorithm progress and results
(function() {
    'use strict';

    const API_BASE = '/v1';
    const TOKEN_KEY = 'plansphere_token';
    
    let timetableId = null;
    let pollInterval = null;
    let currentStep = 0;

    // Get timetable ID from URL hash or localStorage
    function getTimetableId() {
        // Try URL hash first: #generated-11
        const hash = window.location.hash;
        const match = hash.match(/#generated-(\d+)/);
        if (match) {
            return parseInt(match[1]);
        }
        
        // Try localStorage
        const stored = localStorage.getItem('current_timetable_id');
        if (stored) {
            return parseInt(stored);
        }
        
        return null;
    }

    // Get auth token
    function getAuthToken() {
        return localStorage.getItem(TOKEN_KEY);
    }

    // Fetch API helper
    async function fetchAPI(endpoint, options = {}) {
        const token = getAuthToken();
        
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            }
        };

        const response = await fetch(`${API_BASE}${endpoint}`, {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...options.headers
            }
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: 'Request failed' }));
            throw new Error(error.detail || `HTTP ${response.status}`);
        }

        return response.json();
    }

    // Simulate algorithm progress steps
    function animateProgress() {
        const steps = ['step-1', 'step-2', 'step-3', 'step-4'];
        const statusTexts = [
            'Gathering context...',
            'Running genetic algorithm...',
            'Checking constraints...',
            'Finalizing schedule...'
        ];

        currentStep = 0;

        const stepInterval = setInterval(() => {
            if (currentStep > 0) {
                document.getElementById(steps[currentStep - 1]).classList.remove('active');
                document.getElementById(steps[currentStep - 1]).classList.add('completed');
            }

            if (currentStep < steps.length) {
                document.getElementById(steps[currentStep]).classList.add('active');
                document.getElementById('status-text').textContent = statusTexts[currentStep];
                currentStep++;
            } else {
                clearInterval(stepInterval);
            }
        }, 800);

        return stepInterval;
    }

    // Poll for timetable status
    async function checkGenerationStatus() {
        try {
            const data = await fetchAPI(`/timetables/${timetableId}/generated-data`);
            
            console.log('[Generated Page] Status:', data.status);

            if (data.status === 'generated' && data.schedule_data) {
                // Generation complete!
                if (pollInterval) {
                    clearInterval(pollInterval);
                    pollInterval = null;
                }
                
                showSuccess(data);
            } else if (data.status === 'generating') {
                // Still generating
                console.log('[Generated Page] Still generating...');
            } else if (data.status === 'finalized') {
                // May need to trigger generation
                console.log('[Generated Page] Timetable is finalized but not generated yet');
                // Keep polling - backend should be generating
            } else {
                // Error or unexpected status
                console.warn('[Generated Page] Unexpected status:', data.status);
            }
        } catch (error) {
            console.error('[Generated Page] Error checking status:', error);
            showError(error.message);
        }
    }

    // Show success and display timetable
    function showSuccess(data) {
        console.log('[Generated Page] Generation complete!', data);

        // Complete all steps
        const steps = ['step-1', 'step-2', 'step-3', 'step-4'];
        steps.forEach(step => {
            document.getElementById(step).classList.remove('active');
            document.getElementById(step).classList.add('completed');
        });

        // Update status
        document.getElementById('status-text').textContent = 'Timetable generated successfully!';
        const badge = document.getElementById('status-badge');
        badge.textContent = 'SUCCESS';
        badge.classList.remove('generating');
        badge.classList.add('success');

        // Hide spinner, show checkmark
        document.getElementById('spinner').style.display = 'none';
        document.getElementById('success-check').style.display = 'block';

        // Wait for animation, then show timetable
        setTimeout(() => {
            renderTimetable(data);
        }, 1500);
    }

    // Show error
    function showError(message) {
        console.error('[Generated Page] Error:', message);
        
        document.getElementById('status-text').textContent = `Error: ${message}`;
        const badge = document.getElementById('status-badge');
        badge.textContent = 'ERROR';
        badge.classList.remove('generating');
        badge.classList.add('error');
        
        document.getElementById('spinner').style.display = 'none';
        
        // Show retry button
        const progressDiv = document.getElementById('progress-steps');
        progressDiv.innerHTML += `
            <div style="text-align: center; margin-top: 30px;">
                <button class="btn btn-primary" onclick="location.reload()">
                    🔄 Retry
                </button>
            </div>
        `;
    }

    // Render timetable
    function renderTimetable(data) {
        console.log('[Generated Page] Rendering timetable');

        const schedule = data.schedule_data;
        if (!schedule || typeof schedule !== 'object') {
            console.error('[Generated Page] Invalid schedule data');
            return;
        }

        // Get days and calculate stats
        const days = data.days_of_week || Object.keys(schedule);
        const periodsPerDay = data.periods_per_day || 8;
        const startTime = data.start_time || '08:00';
        const periodDuration = data.period_duration || 45;

        // Count total classes
        let totalClasses = 0;
        days.forEach(day => {
            if (schedule[day]) {
                totalClasses += Object.keys(schedule[day]).length;
            }
        });

        // Update stats
        document.getElementById('stat-days').textContent = days.length;
        document.getElementById('stat-periods').textContent = periodsPerDay;
        document.getElementById('stat-classes').textContent = totalClasses;
        document.getElementById('stats-grid').style.display = 'grid';

        // Render table header
        const thead = document.querySelector('#timetable-table thead tr');
        thead.innerHTML = '<th class="time-cell">Time</th>';
        days.forEach(day => {
            thead.innerHTML += `<th>${day}</th>`;
        });

        // Render table body
        const tbody = document.getElementById('timetable-body');
        tbody.innerHTML = '';

        const timeSlots = generateTimeSlots(startTime, periodsPerDay, periodDuration);

        timeSlots.forEach((timeSlot, index) => {
            const period = index + 1;
            const row = document.createElement('tr');
            
            // Time cell
            row.innerHTML = `<td class="time-cell">${timeSlot}</td>`;

            // Day cells
            days.forEach(day => {
                const slot = schedule[day] && schedule[day][period.toString()];
                if (slot) {
                    const type = (slot.type || '').toLowerCase();
                    row.innerHTML += `
                        <td>
                            <div class="class-slot ${type}">
                                <div class="subject">${slot.subject || 'Unknown'}</div>
                                <div class="code">${slot.subject_code || 'N/A'}</div>
                                <div class="teacher">👨‍🏫 ${slot.teacher || 'TBA'}</div>
                                <div class="room">🏫 ${slot.room || 'N/A'}</div>
                            </div>
                        </td>
                    `;
                } else {
                    row.innerHTML += `<td><div class="empty-slot">—</div></td>`;
                }
            });

            tbody.appendChild(row);
        });

        // Show timetable section
        document.getElementById('timetable-section').classList.add('show');

        // Scroll to timetable smoothly
        setTimeout(() => {
            document.getElementById('timetable-section').scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }, 300);
    }

    // Generate time slots
    function generateTimeSlots(startTime, periods, duration) {
        const slots = [];
        let [hours, minutes] = startTime.split(':').map(Number);

        for (let i = 0; i < periods; i++) {
            const startH = hours.toString().padStart(2, '0');
            const startM = minutes.toString().padStart(2, '0');
            
            minutes += duration;
            if (minutes >= 60) {
                hours += Math.floor(minutes / 60);
                minutes = minutes % 60;
            }
            
            const endH = hours.toString().padStart(2, '0');
            const endM = minutes.toString().padStart(2, '0');
            
            slots.push(`${startH}:${startM} - ${endH}:${endM}`);
        }

        return slots;
    }

    // Download PDF (placeholder)
    function downloadPDF() {
        alert('PDF download feature coming soon! For now, use the Print button.');
        window.print();
    }

    // Go to dashboard
    function goToDashboard() {
        window.location.hash = '#dashboard';
    }

    // Make functions global
    window.downloadPDF = downloadPDF;
    window.goToDashboard = goToDashboard;

    // Initialize on page load
    function init() {
        console.log('[Generated Page] Initializing...');

        timetableId = getTimetableId();
        
        if (!timetableId) {
            console.error('[Generated Page] No timetable ID found');
            showError('No timetable ID found. Please generate a timetable first.');
            return;
        }

        console.log('[Generated Page] Timetable ID:', timetableId);

        // Start progress animation
        animateProgress();

        // Start polling for status
        checkGenerationStatus(); // Check immediately
        pollInterval = setInterval(checkGenerationStatus, 2000); // Then every 2 seconds

        // Stop polling after 30 seconds as safety measure
        setTimeout(() => {
            if (pollInterval) {
                clearInterval(pollInterval);
                console.warn('[Generated Page] Polling timeout');
                showError('Generation is taking longer than expected. Please refresh the page.');
            }
        }, 30000);
    }

    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();

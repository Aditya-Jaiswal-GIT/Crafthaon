// ===== TIMETABLE VIEW SCRIPT =====
// Displays the generated timetable from the wizard

(function() {
  'use strict';

  const API_BASE = '/v1';
  const TOKEN_KEY = 'plansphere_token';
  
  let timetableId = null;
  let timetableData = null;
  let classrooms = [];
  let classroomsLoaded = false;
  let processingTimeout = null;
  let parsedScheduleCache = null;

  // ==========================================
  // HELPER FUNCTIONS
  // ==========================================

  function getAuthToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  async function fetchAPI(endpoint, options = {}) {
    const token = getAuthToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...(options.headers || {})
    };

    try {
      const response = await fetch(API_BASE + endpoint, {
        ...options,
        headers,
        cache: 'no-store'
      });

      if (response.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        window.location.href = '/';
        return null;
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `API Error: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('[TimetableView] API Error:', error);
      throw error;
    }
  }

  function showError(message) {
    document.getElementById('loading-state').classList.add('hidden');
    document.getElementById('error-state').classList.remove('hidden');
    document.getElementById('main-content').classList.add('hidden');
    document.getElementById('error-message').textContent = message;
  }

  function showContent() {
    document.getElementById('loading-state').classList.add('hidden');
    document.getElementById('error-state').classList.add('hidden');
    document.getElementById('main-content').classList.remove('hidden');
  }

  function normalizeScheduleData(raw) {
    if (!raw) {
      return null;
    }

    if (typeof raw === 'string') {
      try {
        return JSON.parse(raw);
      } catch (error) {
        console.error('[TimetableView] Failed to parse schedule_data string:', error);
        return null;
      }
    }

    if (typeof raw === 'object') {
      return raw;
    }

    return null;
  }

  function getScheduleDataLength(raw) {
    if (!raw) {
      return 0;
    }

    if (typeof raw === 'string') {
      return raw.length;
    }

    try {
      return JSON.stringify(raw).length;
    } catch (error) {
      console.warn('[TimetableView] Unable to stringify schedule_data for length check:', error);
      return 0;
    }
  }

  function getSchedulePreview(raw) {
    if (!raw) {
      return 'null';
    }

    try {
      const previewSource = typeof raw === 'string' ? raw : JSON.stringify(raw);
      return previewSource.substring(0, 200);
    } catch (error) {
      console.warn('[TimetableView] Unable to create schedule_data preview:', error);
      return '[unavailable]';
    }
  }

  function getScheduleData() {
    if (!timetableData || !timetableData.schedule_data) {
      return null;
    }

    if (!parsedScheduleCache) {
      parsedScheduleCache = normalizeScheduleData(timetableData.schedule_data);
    }

    return parsedScheduleCache;
  }

  // ==========================================
  // DATA LOADING
  // ==========================================

  function getTimetableIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const queryId = params.get('id');
    if (queryId) {
      return queryId;
    }

    const hash = window.location.hash;
    const hashMatch = hash.match(/timetable-(\d+)/);
    if (hashMatch) {
      return hashMatch[1];
    }

    return null;
  }

  function scheduleProcessingRefresh() {
    if (processingTimeout) {
      return;
    }

    processingTimeout = setTimeout(async () => {
      processingTimeout = null;
      try {
        await hydrateTimetableView({ isPoll: true });
      } catch (error) {
        console.error('[TimetableView] Error during processing refresh:', error);
        showError(error.message || 'Failed to refresh timetable');
      }
    }, 4000);
  }

  async function loadTimetable(isPoll = false) {
    try {
      console.log('[TimetableView] Loading timetable:', timetableId);
      
      const data = await fetchAPI(`/timetables/${timetableId}/generated-data`);
      if (!data) {
        throw new Error('Failed to load timetable data');
      }

      // COMPREHENSIVE DEBUGGING
      console.log('========== API RESPONSE DEBUG ==========');
      console.log('[TimetableView] Full API Response:', data);
      console.log('[TimetableView] Status:', data.status);
      console.log('[TimetableView] Schedule data exists:', !!data.schedule_data);
      console.log('[TimetableView] Schedule data type:', typeof data.schedule_data);
      console.log('[TimetableView] Schedule data length:', getScheduleDataLength(data.schedule_data));
      console.log('[TimetableView] Schedule data preview:', getSchedulePreview(data.schedule_data));
      console.log('========================================');

      // Check if timetable is still processing
      if (data.status === 'processing' || data.status === 'generating') {
        console.log('[TimetableView] Status is processing/generating - showing processing state');
        showProcessing();
        scheduleProcessingRefresh();
        return null;
      }

      // Check if timetable generation failed
      if (data.status === 'failed') {
        throw new Error('Timetable generation failed. Please try generating again.');
      }

      timetableData = data;
      parsedScheduleCache = null;
      clearProcessingRefresh();
      console.log('[TimetableView] Timetable data saved to global variable');
      
      return data;
    } catch (error) {
      console.error('[TimetableView] Error loading timetable:', error);
      throw error;
    }
  }

  function clearProcessingRefresh() {
    if (processingTimeout) {
      clearTimeout(processingTimeout);
      processingTimeout = null;
    }
  }

  function showProcessing() {
    document.getElementById('loading-state').classList.remove('hidden');
    document.getElementById('error-state').classList.add('hidden');
    document.getElementById('main-content').classList.add('hidden');
    
    //Update message
    const loadingDiv = document.getElementById('loading-state');
    if (loadingDiv) {
      loadingDiv.innerHTML = `
        <div class="text-center">
          <div class="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p class="text-gray-600">Generation in progress...</p>
          <p class="text-sm text-gray-500 mt-2">Auto-refreshing in a few seconds</p>
        </div>
      `;
    }
  }

  async function loadClassrooms() {
    try {
      const data = await fetchAPI(`/timetables/${timetableId}/classrooms`);
      if (data && Array.isArray(data)) {
        classrooms = data;
        classroomsLoaded = true;
        console.log('[TimetableView] Loaded classrooms:', classrooms.length);
      }
    } catch (error) {
      console.error('[TimetableView] Error loading classrooms:', error);
      classrooms = [];
    }
  }

  // ==========================================
  // TIMETABLE RENDERING
  // ==========================================

  function renderTimetable() {
    console.log('[TimetableView] ========== RENDER TIMETABLE CALLED ==========');
    console.log('[TimetableView] Timetable data:', timetableData);
    
    if (!timetableData) {
      console.error('[TimetableView] ERROR: No timetable data available');
      showError('No timetable data available');
      return;
    }

    console.log('[TimetableView] Data fields:', {
      name: timetableData.name,
      academic_year: timetableData.academic_year,
      periods_per_day: timetableData.periods_per_day,
      days_of_week: timetableData.days_of_week,
      start_time: timetableData.start_time,
      period_duration: timetableData.period_duration,
      breaks_per_day: timetableData.breaks_per_day
    });

    // Update title and info
    const titleEl = document.getElementById('timetable-title');
    const subtitleEl = document.getElementById('timetable-subtitle');
    
    console.log('[TimetableView] Title element:', titleEl);
    console.log('[TimetableView] Subtitle element:', subtitleEl);
    
    if (titleEl) {
      titleEl.textContent = timetableData.name || 'Generated Timetable';
    }
    if (subtitleEl) {
      subtitleEl.textContent = `Academic Year ${timetableData.academic_year || new Date().getFullYear()}`;
    }
    
    // Update info cards
    const periodsPerDay = timetableData.periods_per_day || 8;
    const daysOfWeek = timetableData.days_of_week || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    
    console.log('[TimetableView] Periods per day:', periodsPerDay);
    console.log('[TimetableView] Days of week:', daysOfWeek);
    
    const totalPeriodsEl = document.getElementById('total-periods');
    const workingDaysEl = document.getElementById('working-days');
    
    if (totalPeriodsEl) {
      totalPeriodsEl.textContent = periodsPerDay;
    }
    if (workingDaysEl) {
      workingDaysEl.textContent = daysOfWeek.length;
    }
    
    // Update edit link
    const editLink = document.getElementById('edit-link');
    if (editLink) {
      editLink.href = `#timetable-setup-${timetableId}`;
      console.log('[TimetableView] Edit link updated to:', editLink.href);
    }

    // Populate class selector
    console.log('[TimetableView] Rendering class selector...');
    renderClassSelector();

    // Render the timetable grid
    console.log('[TimetableView] Rendering timetable grid...');
    renderTimetableGrid();
    
    console.log('[TimetableView] Showing content...');
    showContent();
    console.log('[TimetableView] ========== RENDER COMPLETE ==========');
  }

  function renderClassSelector() {
    const selector = document.getElementById('class-selector');
    if (!selector) return;

    selector.innerHTML = '';

    if (classrooms.length === 0) {
      const option = document.createElement('option');
      option.value = '';
      option.textContent = 'No classes available';
      selector.appendChild(option);
      return;
    }

    classrooms.forEach(classroom => {
      const option = document.createElement('option');
      option.value = classroom.id;
      option.textContent = classroom.name;
      selector.appendChild(option);
    });

    // Auto-select first class
    if (classrooms.length > 0) {
      selector.value = classrooms[0].id;
    }

    // Add change listener
    selector.addEventListener('change', () => {
      console.log('[TimetableView] Class selector changed:', selector.value);
      // Future: Load different timetable for selected class
    });
  }

  function renderTimetableGrid() {
    console.log('[TimetableView] >>> renderTimetableGrid called');
    
    const thead = document.getElementById('timetable-head');
    const tbody = document.getElementById('timetable-body');
    
    console.log('[TimetableView] Thead element:', thead);
    console.log('[TimetableView] Tbody element:', tbody);
    
    if (!thead || !tbody) {
      console.error('[TimetableView] ERROR: Table elements not found!');
      return;
    }

    // Parse days_of_week - it comes as a PostgreSQL array string like "{Monday,Tuesday,Wednesday}"
    let daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    if (timetableData.days_of_week) {
      if (typeof timetableData.days_of_week === 'string') {
        // Remove curly braces and split
        const cleanStr = timetableData.days_of_week.replace(/[{}]/g, '');
        daysOfWeek = cleanStr.split(',').filter(d => d.trim());
      } else if (Array.isArray(timetableData.days_of_week)) {
        daysOfWeek = timetableData.days_of_week;
      }
    }

    // Use backend field names: default_slot_duration instead of period_duration
    const periodsPerDay = timetableData.periods_per_day || 8;
    const startTime = timetableData.start_time || '08:00';
    const periodDuration = timetableData.default_slot_duration || timetableData.period_duration || 45;
    const breaksPerDay = timetableData.breaks_per_day || 0;

    console.log('[TimetableView] Grid configuration:', {
      daysOfWeek,
      periodsPerDay,
      startTime,
      periodDuration,
      breaksPerDay
    });

    // Generate time slots
    const timeSlots = generateTimeSlots(startTime, periodsPerDay, periodDuration, breaksPerDay);
    console.log('[TimetableView] Generated time slots:', timeSlots.length, timeSlots);

    // Render header
    const headerHTML = `
      <tr>
        <th class="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-gray-300 bg-white">
          Time
        </th>
        ${daysOfWeek.map(day => `
          <th class="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-r border-gray-300">
            ${day}
          </th>
        `).join('')}
      </tr>
    `;
    thead.innerHTML = headerHTML;
    console.log('[TimetableView] Header HTML set');

    // Render body
    const bodyHTML = timeSlots.map(slot => `
      <tr class="hover:bg-gray-50 transition-colors">
        <td class="px-4 py-3 text-sm font-medium text-gray-900 whitespace-nowrap border-r border-gray-300 bg-gray-50">
          ${slot.label}
          <div class="text-xs text-gray-500">${slot.startTime} - ${slot.endTime}</div>
        </td>
        ${daysOfWeek.map(day => renderCell(day, slot)).join('')}
      </tr>
    `).join('');
    tbody.innerHTML = bodyHTML;
    console.log('[TimetableView] Body HTML set, rows:', timeSlots.length);
    console.log('[TimetableView] >>> renderTimetableGrid complete');
  }

  function generateTimeSlots(startTime, periodsPerDay, periodDuration, breaksPerDay) {
    const slots = [];
    let currentTime = timeToMinutes(startTime);
    let periodCount = 0;
    let breakCount = 0;

    // Simple distribution: add a break after every few periods
    const periodsBeforeBreak = breaksPerDay > 0 ? Math.max(1, Math.floor(periodsPerDay / (breaksPerDay + 1))) : periodsPerDay;

    for (let i = 0; i < periodsPerDay + breaksPerDay; i++) {
      if (breakCount < breaksPerDay && periodCount > 0 && periodCount % periodsBeforeBreak === 0) {
        // Add break
        const breakDuration = 15; // Default break duration
        const startMin = currentTime;
        const endMin = currentTime + breakDuration;
        
        slots.push({
          type: 'break',
          label: `Break ${breakCount + 1}`,
          startTime: minutesToTime(startMin),
          endTime: minutesToTime(endMin),
          duration: breakDuration
        });
        
        currentTime = endMin;
        breakCount++;
      } else if (periodCount < periodsPerDay) {
        // Add period
        const startMin = currentTime;
        const endMin = currentTime + periodDuration;
        
        slots.push({
          type: 'period',
          label: `Period ${periodCount + 1}`,
          startTime: minutesToTime(startMin),
          endTime: minutesToTime(endMin),
          duration: periodDuration,
          periodNumber: periodCount + 1
        });
        
        currentTime = endMin;
        periodCount++;
      }
    }

    return slots;
  }

  function renderCell(day, slot) {
    if (slot.type === 'break') {
      return `
        <td class="px-3 py-4 text-center border-r border-gray-200 bg-yellow-50">
          <div class="flex items-center justify-center gap-2">
            <span class="material-symbols-outlined text-yellow-600 text-sm">coffee</span>
            <span class="text-xs font-medium text-yellow-800">Break</span>
          </div>
        </td>
      `;
    }

    // Check if we have actual schedule data from the backend
    const scheduleData = getScheduleData();
    if (scheduleData) {
      try {
        console.log(`[TimetableView] Rendering cell for ${day}, Period ${slot.periodNumber}`);
        console.log('[TimetableView] Days in schedule:', Object.keys(scheduleData));
        
        // Normalize day lookup to support lowercase keys coming from AI
        const daySchedule = scheduleData[day] || scheduleData[day.toLowerCase()] || scheduleData[day.toUpperCase()];
        console.log(`[TimetableView] Schedule for ${day}:`, daySchedule);
        
        if (daySchedule) {
          let assignment = null;

          if (Array.isArray(daySchedule)) {
            assignment = daySchedule.find(entry => {
              return entry.period === slot.periodNumber ||
                entry.period_number === slot.periodNumber ||
                entry.slot === slot.periodNumber;
            });
          } else {
            assignment = daySchedule[slot.periodNumber] || daySchedule[String(slot.periodNumber)];
          }
          console.log(`[TimetableView] Assignment for period ${slot.periodNumber}:`, assignment);
          
          if (assignment) {
            const isLab = assignment.type === 'Lab' || assignment.type === 'lab';
            const bgColor = isLab ? 'bg-green-50' : 'bg-blue-50';
            const borderColor = isLab ? 'border-green-300' : 'border-blue-300';
            const badgeColor = isLab ? 'bg-green-200 text-green-800' : 'bg-blue-200 text-blue-800';

            const subjectCode = assignment.subject_code || assignment.code || 'N/A';
            const subjectName = assignment.subject || assignment.subject_name || assignment.name || 'Unknown';
            const teacher = assignment.teacher || assignment.instructor || 'TBA';
            const room = assignment.room || assignment.classroom || 'TBA';

            return `
              <td class="px-3 py-4 border-r border-gray-200 ${bgColor} border-l-4 ${borderColor}">
                <div class="space-y-1">
                  <div class="font-semibold text-sm text-gray-900">${subjectCode}</div>
                  <div class="text-xs text-gray-700">${subjectName}</div>
                  <div class="flex items-center gap-1 text-xs text-gray-600">
                    <span class="material-symbols-outlined" style="font-size: 14px;">person</span>
                    <span>${teacher}</span>
                  </div>
                  <div class="flex items-center gap-1">
                    <span class="inline-block px-2 py-0.5 rounded text-xs ${badgeColor}">${room}</span>
                  </div>
                </div>
              </td>
            `;
          }
        }
      } catch (error) {
        console.error('[TimetableView] Error rendering cell with schedule_data:', error);
      }
    } else {
      console.log('[TimetableView] No schedule_data available for rendering');
    }

    // If no schedule data or assignment, show placeholder message
    return `
      <td class="px-3 py-4 text-center border-r border-gray-200 bg-gray-50">
        <div class="text-xs text-gray-400">
          <span class="material-symbols-outlined text-lg text-gray-300">schedule</span>
          <div>Awaiting Schedule</div>
        </div>
      </td>
    `;
  }

  function timeToMinutes(time) {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  function minutesToTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  }

  // ==========================================
  // EXPORT FUNCTIONS
  // ==========================================

  window.toggleDownloadMenu = function() {
    const menu = document.getElementById('download-menu');
    if (menu) {
      menu.classList.toggle('hidden');
    }
  };

  window.downloadTimetable = function(format) {
    console.log(`[TimetableView] Downloading as ${format}`);
    alert(`Download as ${format.toUpperCase()} will be implemented soon!`);
    window.toggleDownloadMenu();
  };

  window.shareTimetable = function() {
    console.log('[TimetableView] Sharing timetable');
    
    if (navigator.share) {
      navigator.share({
        title: 'My Timetable',
        text: 'Check out my generated timetable!',
        url: window.location.href
      }).then(() => {
        console.log('[TimetableView] Shared successfully');
      }).catch(err => {
        console.log('[TimetableView] Share cancelled');
      });
    } else {
      // Fallback: copy link
      navigator.clipboard.writeText(window.location.href).then(() => {
        alert('Link copied to clipboard!');
      });
    }
  };

  // Close download menu when clicking outside
  document.addEventListener('click', (e) => {
    const menu = document.getElementById('download-menu');
    const dropdown = document.querySelector('.download-dropdown');
    
    if (menu && dropdown && !dropdown.contains(e.target)) {
      menu.classList.add('hidden');
    }
  });

  // ==========================================
  // INITIALIZATION
  // ==========================================

  async function hydrateTimetableView({ isPoll = false } = {}) {
    const data = await loadTimetable(isPoll);
    if (!data) {
      return;
    }

    if (!classroomsLoaded) {
      await loadClassrooms();
    }

    renderTimetable();
  }

  window.initTimetableView = async function() {
    console.log('[TimetableView] Initializing timetable view');

    // Get timetable ID from URL, hash, or localStorage
    const urlId = getTimetableIdFromUrl();
    if (urlId) {
      timetableId = urlId;
      localStorage.setItem('current_timetable_id', timetableId);
    } else {
      timetableId = localStorage.getItem('current_timetable_id');
    }

    if (!timetableId) {
      showError('No timetable ID found. Please create a timetable first.');
      return;
    }

    console.log('[TimetableView] Using timetable ID:', timetableId);

    try {
      await hydrateTimetableView();
      console.log('[TimetableView] Initialization complete');
    } catch (error) {
      console.error('[TimetableView] Initialization error:', error);
      showError(error.message || 'Failed to load timetable');
    }
  };

  // Do NOT auto-initialize - wait for app.js to call initTimetableView()
  // This prevents conflicts with other pages that might load this script

})();

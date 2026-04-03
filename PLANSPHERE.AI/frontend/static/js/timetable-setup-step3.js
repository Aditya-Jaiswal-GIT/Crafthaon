// ===== TIMETABLE WIZARD - STEP 3 DYNAMIC DATA LOADING =====
// This module handles fetching and rendering existing user data for Step 3

(function() {
  'use strict';

  const API_BASE = '/v1';
  const TOKEN_KEY = 'plansphere_token';

  // Helper to get auth token
  function getAuthToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  // Helper for API calls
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
      console.error('[Step3] API Error:', error);
      throw error;
    }
  }

  // Main function to load existing data for Step 3
  window.loadExistingDataForStep3 = async function() {
    console.log('[Step3] Loading existing data for Step 3...');
    
    // Access global wizardData from main wizard script
    if (!window.wizardData) {
      console.error('[Step3] wizardData not found in global scope!');
      return;
    }
    
    try {
      // Fetch all user's existing data in parallel
      console.log('[Step3] Fetching from APIs...');
      const [courses, instructors, rooms, branches] = await Promise.all([
        fetchAPI('/courses').catch(err => { console.error('[Step3] Courses fetch error:', err); return []; }),
        fetchAPI('/instructors').catch(err => { console.error('[Step3] Instructors fetch error:', err); return []; }),
        fetchAPI('/rooms').catch(err => { console.error('[Step3] Rooms fetch error:', err); return []; }),
        fetchAPI('/branches').catch(err => { console.error('[Step3] Branches fetch error:', err); return []; })
      ]);

      console.log('[Step3] Fetched data:', { 
        courses: courses?.length, 
        instructors: instructors?.length, 
        rooms: rooms?.length, 
        branches: branches?.length 
      });

      // Store available data in wizardData
      window.wizardData.availableCourses = courses || [];
      window.wizardData.availableInstructors = instructors || [];
      window.wizardData.availableRooms = rooms || [];
      window.wizardData.availableClasses = branches || [];

      // Initialize selected items arrays if not already present
      if (!window.wizardData.subjects) window.wizardData.subjects = [];
      if (!window.wizardData.teachers) window.wizardData.teachers = [];
      if (!window.wizardData.rooms) window.wizardData.rooms = [];
      if (!window.wizardData.classes) window.wizardData.classes = [];

      // Render the data in UI
      renderStep3Data();
      
      console.log('[Step3] Data loaded and rendered successfully');
    } catch (error) {
      console.error('[Step3] Error loading existing data:', error);
      showStepMessage('Error loading existing data: ' + error.message, true);
    }
  };

  // Render all Step 3 data sections
  function renderStep3Data() {
    console.log('[Step3] Rendering Step 3 data...');
    
    // Subjects (from Courses)
    renderSelectableList(
      'subject-list',
      window.wizardData.availableCourses || [],
      window.wizardData.subjects || [],
      (course) => `${course.code} - ${course.title || course.name || 'Untitled'}`,
      (course) => course.id,
      'subjects'
    );

    // Teachers (from Instructors)
    renderSelectableList(
      'teacher-list',
      window.wizardData.availableInstructors || [],
      window.wizardData.teachers || [],
      (instructor) => instructor.name,
      (instructor) => instructor.id,
      'teachers'
    );

    // Rooms (from Classrooms)
    renderSelectableList(
      'room-list',
      window.wizardData.availableRooms || [],
      window.wizardData.rooms || [],
      (room) => `${room.name}${room.building ? ' - ' + room.building : ''}`,
     (room) => room.id,
      'rooms'
    );

    // Classes (from Branches)
    renderSelectableList(
      'class-list',
      window.wizardData.availableClasses || [],
      window.wizardData.classes || [],
      (branch) => `${branch.name}${branch.code ? ' (' + branch.code + ')' : ''}`,
      (branch) => branch.id,
      'classes'
    );
  }

  // Render a selectable list with checkboxes
  function renderSelectableList(listId, availableItems, selectedItems, displayFn, idFn, dataKey) {
    const list = document.getElementById(listId);
    if (!list) {
      console.warn(`[Step3] List element not found: ${listId}`);
      return;
    }

    // Empty state
    if (!availableItems || availableItems.length === 0) {
      const emptyMessages = {
        'subject-list': 'No subjects available. Please add courses in the <a href="#courses" class="text-blue-600 hover:underline font-semibold">Courses</a> section first.',
        'teacher-list': 'No teachers available. Please add instructors in the <a href="#instructors" class="text-blue-600 hover:underline font-semibold">Instructors</a> section first.',
        'room-list': 'No rooms available. Please add classrooms in the <a href="#classrooms" class="text-blue-600 hover:underline font-semibold">Classrooms</a> section first.',
        'class-list': 'No classes available. Please add branches/programs in the <a href="#courses" class="text-blue-600 hover:underline font-semibold">Courses</a> section first.'
      };
      list.innerHTML = `<li class="text-gray-600 text-sm p-4 bg-gray-50 rounded-md">${emptyMessages[listId] || 'No items available.'}</li>`;
      return;
    }

    // Render selectable items with checkboxes
    list.innerHTML = availableItems.map(item => {
      const itemId = idFn(item);
      const isSelected = selectedItems.some(selected => idFn(selected) === itemId);
      const displayText = displayFn(item);
      
      return `
        <li class="flex items-center gap-3 bg-white p-3 rounded-md border text-sm hover:bg-blue-50 transition-colors">
          <input 
            type="checkbox" 
            id="item-${dataKey}-${itemId}"
            ${isSelected ? 'checked' : ''}
            onchange="window.toggleItemSelection('${dataKey}', ${itemId})"
            class="h-4 w-4 rounded border-gray-300 text-blue-600 cursor-pointer focus:ring-2 focus:ring-blue-500"
          >
          <label for="item-${dataKey}-${itemId}" class="font-medium flex-1 cursor-pointer">
            ${displayText}
          </label>
        </li>
      `;
    }).join('');

    // Add count indicator to section header
    updateCountBadge(list, selectedItems.length, availableItems.length);
  }

  // Update count badge on section header
  function updateCountBadge(list, selectedCount, totalCount) {
    // Find the h3 header that precedes this list
    let header = list.previousElementSibling;
    while (header && header.tagName !== 'H3') {
      header = header.previousElementSibling;
    }
    
    if (header) {
      const existingBadge = header.querySelector('.count-badge');
      if (existingBadge) existingBadge.remove();
      
      const badge = document.createElement('span');
      badge.className = 'count-badge ml-2 text-sm font-normal text-blue-600';
      badge.textContent = `(${selectedCount}/${totalCount} selected)`;
      header.appendChild(badge);
    }
  }

  // Toggle item selection (called from checkbox onchange)
  window.toggleItemSelection = function(dataKey, itemId) {
    console.log(`[Step3] Toggling selection: ${dataKey}, ID: ${itemId}`);
    
    if (!window.wizardData) {
      console.error('[Step3] wizardData not available');
      return;
    }
    
    // Map dataKey to available array key
    const mapping = {
      'subjects': 'availableCourses',
      'teachers': 'availableInstructors',
      'rooms': 'availableRooms',
      'classes': 'availableClasses'
    };
    
    const availableArray = window.wizardData[mapping[dataKey]] || [];
    const selectedArray = window.wizardData[dataKey] || [];
    
    // Find the item in available array
    const item = availableArray.find(i => i.id === itemId);
    if (!item) {
      console.error(`[Step3] Item not found: ${itemId} in ${mapping[dataKey]}`);
      return;
    }
    
    // Check if already selected
    const index = selectedArray.findIndex(i => i.id === itemId);
    
    if (index > -1) {
      // Unselect - remove from selected array
      selectedArray.splice(index, 1);
      console.log(`[Step3] Unselected ${dataKey} item:`, item.name || item.code);
    } else {
      // Select - add to selected array
      selectedArray.push(item);
      console.log(`[Step3] Selected ${dataKey} item:`, item.name || item.code);
    }
    
    // Re-render to update UI
    renderStep3Data();
  };

  // Helper to show messages (uses main wizard's function if available)
  function showStepMessage(message, isError = false) {
    if (typeof window.showMessage === 'function') {
      window.showMessage(message, isError);
    } else {
      console.log(`[Step3] ${isError ? 'ERROR' : 'INFO'}: ${message}`);
    }
  }

  console.log('[Step3] Step 3 dynamic loading module loaded successfully');
})();

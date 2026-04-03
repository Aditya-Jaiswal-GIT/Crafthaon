// Classrooms Management Module
console.log('[Classrooms.js] Loading classrooms module');

const API_BASE = '/v1';
const TOKEN_KEY = 'plansphere_token';
let classrooms = [];
let editingClassroomId = null;

// Helper to get auth token
function getAuthToken() {
    return localStorage.getItem(TOKEN_KEY);
}

// Helper to get auth headers
function getAuthHeaders() {
    const token = getAuthToken();
    return {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
    };
}

// Initialization
window.initClassrooms = function() {
    console.log('[Classrooms.js] Initializing Classrooms Module');
    fetchClassrooms();
    
    // Search listener
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            renderClassrooms(e.target.value);
        });
    }

    // Add button listener
    const addBtn = document.getElementById('add-classroom-btn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            openClassroomModal();
        });
    }
};

// Fetch Classrooms
async function fetchClassrooms() {
    try {
        console.log('[Classrooms.js] Fetching classrooms...');
        const response = await fetch(`${API_BASE}/rooms`, {
            headers: getAuthHeaders()
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch classrooms');
        }
        
        classrooms = await response.json();
        console.log('[Classrooms.js] Fetched classrooms:', classrooms);
        renderClassrooms();
    } catch (error) {
        console.error('[Classrooms.js] Error:', error);
        const container = document.getElementById('classrooms-container');
        if (container) {
            container.innerHTML = 
                '<div class="text-center text-red-500 py-12">Error loading classrooms. Please try again.</div>';
        }
    }
}

// Render Classrooms
function renderClassrooms(searchTerm = '') {
    const container = document.getElementById('classrooms-container');
    if (!container) return;
    
    container.innerHTML = '';

    // Filter classrooms
    const filtered = classrooms.filter(room => {
        const search = searchTerm.toLowerCase();
        return (
            (room.name && room.name.toLowerCase().includes(search)) ||
            (room.building && room.building.toLowerCase().includes(search)) ||
            (room.room_type && room.room_type.toLowerCase().includes(search))
        );
    });

    if (filtered.length === 0) {
        container.innerHTML = '<div class="text-center text-gray-500 py-12">No classrooms found. Click "Add Classroom" to create one.</div>';
        return;
    }

    // Group by Building
    const grouped = filtered.reduce((acc, room) => {
        const building = room.building || 'Unspecified Building';
        if (!acc[building]) acc[building] = [];
        acc[building].push(room);
        return acc;
    }, {});

    // Render Groups
    for (const [building, rooms] of Object.entries(grouped)) {
        const section = document.createElement('div');
        section.innerHTML = `
            <h2 class="text-2xl font-bold text-gray-800 border-b pb-3 mb-6">${building}</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 room-grid">
                <!-- Rooms injected here -->
            </div>
        `;
        
        const grid = section.querySelector('.room-grid');
        rooms.forEach(room => {
            const card = createRoomCard(room);
            grid.appendChild(card);
        });

        container.appendChild(section);
    }
}

function createRoomCard(room) {
    const div = document.createElement('div');
    div.className = 'bg-white border border-secondary-200 rounded-lg shadow-sm p-6 flex flex-col gap-4';

    // Determine icon and color based on room type
    let icon = 'door_front';
    let colorClass = 'bg-blue-100 text-blue-600';
    
    const type = (room.room_type || '').toLowerCase();
    if (type.includes('lab')) {
        icon = type.includes('computer') ? 'computer' : 'science';
        colorClass = type.includes('computer') ? 'bg-purple-100 text-purple-600' : 'bg-green-100 text-green-600';
    } else if (type.includes('lecture')) {
        icon = 'door_front';
        colorClass = 'bg-blue-100 text-blue-600';
    } else if (type.includes('auditorium')) {
        icon = 'campaign';
        colorClass = 'bg-yellow-100 text-yellow-600';
    } else if (type.includes('interactive') || type.includes('smart')) {
        icon = 'smart_display';
        colorClass = 'bg-indigo-100 text-indigo-600';
    }

    // Parse equipment if it's a string
    let equipmentList = [];
    if (room.equipment) {
        if (typeof room.equipment === 'string') {
            equipmentList = room.equipment.split(',').map(e => e.trim()).filter(e => e);
        } else if (Array.isArray(room.equipment)) {
            equipmentList = room.equipment;
        }
    }

    div.innerHTML = `
        <div class="flex items-start justify-between">
            <div class="flex items-center gap-4">
                <div class="flex-shrink-0 w-12 h-12 flex items-center justify-center ${colorClass} rounded-lg">
                    <span class="material-symbols-outlined">${icon}</span>
                </div>
                <div>
                    <h3 class="font-semibold text-secondary-900">Room ${room.name || 'N/A'}</h3>
                    <p class="text-sm text-secondary-500">${room.room_type || 'Classroom'}</p>
                </div>
            </div>
            <div class="flex gap-2">
                <button onclick="editClassroom(${room.id})" class="text-secondary-400 hover:text-blue-600" title="Edit">
                    <span class="material-symbols-outlined">edit</span>
                </button>
                <button onclick="deleteClassroom(${room.id})" class="text-secondary-400 hover:text-red-600" title="Delete">
                    <span class="material-symbols-outlined">delete</span>
                </button>
            </div>
        </div>
        <div>
            <div class="flex justify-between items-center text-sm text-secondary-500 mb-1">
                <span>Capacity</span>
                <span class="font-medium text-secondary-700">${room.capacity || 0} students</span>
            </div>
            <div class="w-full bg-secondary-200 rounded-full h-2">
                <div class="${colorClass.replace('100', '600').replace('text-', 'bg-')} h-2 rounded-full" style="width: 85%"></div>
            </div>
        </div>
        ${equipmentList.length > 0 ? `
            <div>
                <h4 class="text-sm font-medium text-secondary-500 mb-2">Equipment</h4>
                <div class="flex flex-wrap gap-2">
                    ${equipmentList.map(eq => `
                        <span class="inline-flex items-center rounded-full ${colorClass} px-3 py-1 text-xs font-medium">${eq}</span>
                    `).join('')}
                </div>
            </div>
        ` : ''}
    `;
    return div;
}

// Modal Functions
function openClassroomModal(room = null) {
    editingClassroomId = room ? room.id : null;
    const modal = document.getElementById('classroom-modal');
    const form = document.getElementById('classroom-form');
    const title = document.getElementById('modal-title');
    
    if (room) {
        title.textContent = 'Edit Classroom';
        form.room_number.value = room.name || '';  // Backend uses 'name' but form uses 'room_number'
        form.building.value = room.building || '';
        form.room_type.value = room.room_type || '';
        form.capacity.value = room.capacity || '';
        form.equipment.value = room.equipment || '';
    } else {
        title.textContent = 'Add Classroom';
        form.reset();
    }
    
    modal.classList.remove('hidden');
}

window.closeClassroomModal = function() {
    document.getElementById('classroom-modal').classList.add('hidden');
    document.getElementById('classroom-form').reset();
    editingClassroomId = null;
};

// Edit Classroom
window.editClassroom = async function(id) {
    const room = classrooms.find(r => r.id === id);
    if (room) {
        openClassroomModal(room);
    }
};

// Delete Classroom
window.deleteClassroom = async function(id) {
    if (!confirm('Are you sure you want to delete this classroom?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/rooms/${id}`, { 
            method: 'DELETE',
            headers: getAuthHeaders()
        });
        
        if (response.ok) {
            console.log('[Classrooms.js] Classroom deleted successfully');
            fetchClassrooms();
        } else {
            alert('Failed to delete classroom');
        }
    } catch (error) {
        console.error('[Classrooms.js] Error:', error);
        alert('Error deleting classroom');
    }
};

// Handle Form Submit
window.handleClassroomSubmit = async function(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const rawData = Object.fromEntries(formData.entries());
    
    // Map form fields to backend schema
    const data = {
        name: rawData.room_number,  // Backend expects 'name' not 'room_number'
        building: rawData.building,
        room_type: rawData.room_type,
        capacity: parseInt(rawData.capacity) || 0
    };
    
    // Only add equipment if it's not empty
    if (rawData.equipment && rawData.equipment.trim()) {
        data.equipment = rawData.equipment;
    }
    
    try {
        const url = editingClassroomId 
            ? `${API_BASE}/rooms/${editingClassroomId}` 
            : `${API_BASE}/rooms`;
        
        const method = editingClassroomId ? 'PUT' : 'POST';
        
        console.log('[Classrooms.js] Submitting:', method, url, data);
        
        const response = await fetch(url, {
            method: method,
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        });

        if (response.ok) {
            console.log('[Classrooms.js] Classroom saved successfully');
            closeClassroomModal();
            fetchClassrooms();
        } else {
            const errorText = await response.text();
            console.error('[Classrooms.js] Error response:', errorText);
            alert('Failed to save classroom: ' + errorText);
        }
    } catch (error) {
        console.error('[Classrooms.js] Error:', error);
        alert('Error saving classroom: ' + error.message);
    }
};

console.log('[Classrooms.js] Module loaded successfully');

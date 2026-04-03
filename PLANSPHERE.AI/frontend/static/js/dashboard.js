// Dashboard Page JavaScript
console.log('[Dashboard.js] Loading dashboard module');

function initDashboard() {
    console.log('[Dashboard.js] Initializing dashboard');

    // Update date
    const updateDate = () => {
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const bannerDateEl = document.getElementById('banner-date');
        if (bannerDateEl) {
            bannerDateEl.textContent = dateStr;
        }
    };
    updateDate();
    setInterval(updateDate, 60000);

    // Fetch user info and update welcome message
    const fetchUserInfo = async () => {
        try {
            const token = localStorage.getItem("plansphere_token");
            if (token) {
                const res = await fetch("/v1/me", {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (res.ok) {
                    const user = await res.json();
                    const welcomeNameEl = document.getElementById('welcome-name');
                    if (welcomeNameEl) {
                        welcomeNameEl.textContent = user.full_name || 'User';
                    }
                }
            }
        } catch (err) {
            console.error('[Dashboard.js] Failed to fetch user info:', err);
        }
    };
    fetchUserInfo();

    // Smart Gatekeeper logic for New Timetable button
    console.log('[Dashboard.js] Looking for new-timetable-btn...');
    const newTimetableBtn = document.getElementById('new-timetable-btn');
    console.log('[Dashboard.js] Button found:', newTimetableBtn);
    
    if (newTimetableBtn) {
        console.log('[Dashboard.js] Attaching click listener to New Timetable button');
        newTimetableBtn.addEventListener('click', async () => {
            console.log('[Dashboard.js] New Timetable clicked - smart gatekeeper logic');
            try {
                const token = localStorage.getItem("plansphere_token");
                if (!token) {
                    alert('Please login first');
                    return;
                }

                // Call the Smart Gatekeeper Endpoint
                const res = await fetch("/v1/onboarding/status", {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (!res.ok) {
                    console.error('[Dashboard.js] Failed to fetch onboarding status');
                    alert('Error checking status');
                    return;
                }

                const response = await res.json();
                console.log('[Dashboard.js] Onboarding status:', response);

                // Show alert with the message
                if (response.message) {
                    alert(response.message);
                }

                // Redirect based on status
                switch (response.status) {
                    case 'MISSING_COURSES':
                        window.location.hash = response.redirect;
                        break;
                    case 'MISSING_INSTRUCTORS':
                        window.location.hash = response.redirect;
                        break;
                    case 'MISSING_CLASSROOMS':
                        window.location.hash = response.redirect;
                        break;
                    case 'READY':
                        window.location.hash = response.redirect;
                        break;
                    default:
                        console.warn('[Dashboard.js] Unknown status:', response.status);
                        window.location.hash = '#courses'; // Fallback
                }

            } catch (err) {
                console.error('[Dashboard.js] Error:', err);
                alert('Error: ' + err.message);
            }
        });
        console.log('[Dashboard.js] Click listener attached successfully');
    } else {
        console.error('[Dashboard.js] Button with id "new-timetable-btn" not found!');
    }
}

// Export for use in app.js
window.initDashboard = initDashboard;

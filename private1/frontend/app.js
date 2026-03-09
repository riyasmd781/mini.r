/* ==================== DAILY TRACKER - FRONTEND JS ==================== */

// State Management
let currentUser = null;
let currentDate = new Date();
let selectedDate = new Date();
let trackerData = {};
let allHabits = [];
let todayHabits = {};
const API_URL = 'http://localhost:5000/api';

// Predefined habits database for suggestions
const suggestionDatabase = [
    { name: 'Exercise', category: 'health' },
    { name: 'Drink Water', category: 'health' },
    { name: 'Meditation', category: 'wellness' },
    { name: 'Read', category: 'study' },
    { name: 'Study', category: 'study' },
    { name: 'Yoga', category: 'wellness' },
    { name: 'Running', category: 'health' },
    { name: 'Write Journal', category: 'wellness' },
    { name: 'Healthy Diet', category: 'health' },
    { name: 'Sleep 8 hours', category: 'health' },
    { name: 'Focus Session', category: 'productivity' },
    { name: 'Morning Walk', category: 'health' },
    { name: 'Family Time', category: 'wellness' },
    { name: 'Stretching', category: 'health' },
    { name: 'Learning', category: 'study' },
    { name: 'Project Work', category: 'productivity' },
    { name: 'Hobby Time', category: 'wellness' },
    { name: 'Breakfast', category: 'health' }
];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    checkAuthStatus();
});

// ==================== EVENT LISTENERS ====================
function setupEventListeners() {
    // Auth forms
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('signupForm').addEventListener('submit', handleSignup);

    // Mood buttons
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.addEventListener('click', handleMoodSelection);
    });

    // Tracker inputs
    ['stepsInput', 'waterInput', 'caloriesInput', 'sleepInput'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', updateProgress);
    });

    // Date navigation
    document.getElementById('selectedDate').addEventListener('change', handleDateChange);

    // Habit search
    const habitSearch = document.getElementById('habitSearch');
    if (habitSearch) {
        habitSearch.addEventListener('input', handleHabitSearch);
        habitSearch.addEventListener('blur', ()=> {
            setTimeout(() => {
                document.getElementById('habitSearchResults').classList.add('hidden');
            }, 200);
        });
    }
}

// ==================== AUTHENTICATION ====================
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (response.ok) {
            const data = await response.json();
            currentUser = data.user;
            localStorage.setItem('user', JSON.stringify(data.user));
            localStorage.setItem('token', data.token);
            showDashboard();
            loadDayData();
        } else {
            alert('Invalid credentials');
        }
    } catch (error) {
        // Demo mode
        currentUser = { id: 'user_' + Date.now(), name: email.split('@')[0], email };
        localStorage.setItem('user', JSON.stringify(currentUser));
        showDashboard();
        loadDayData();
    }
}

async function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('fullName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value.trim();

    try {
        const response = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        if (response.ok) {
            alert('Account created! Please login');
            toggleAuth();
            document.getElementById('signupForm').reset();
        }
    } catch (error) {
        alert('Error creating account');
    }
}

function checkAuthStatus() {
    const user = localStorage.getItem('user');
    if (user) {
        currentUser = JSON.parse(user);
        showDashboard();
        loadDayData();
    }
}

function logout() {
    currentUser = null;
    trackerData = {};
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    showLoginPage();
    document.getElementById('loginForm').reset();
}

// ==================== PAGE NAVIGATION ====================
function showLoginPage() {
    document.getElementById('loginPage').classList.add('active');
    document.getElementById('dashboardPage').classList.remove('active');
    document.getElementById('statsPage').classList.remove('active');
}

function showDashboard() {
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('dashboardPage').classList.add('active');
    document.getElementById('statsPage').classList.remove('active');
    loadHabits();
    updateDashboardUI();
}

function viewStats() {
    document.getElementById('statsPage').classList.add('active');
    document.getElementById('dashboardPage').classList.remove('active');
    setDefaultStatsRange();
}

function backToDashboard() {
    document.getElementById('dashboardPage').classList.add('active');
    document.getElementById('statsPage').classList.remove('active');
}

function toggleAuth() {
    document.getElementById('loginForm').parentElement.classList.toggle('hidden');
    document.getElementById('signupBox').classList.toggle('hidden');
}

// ==================== DATE FUNCTIONS ====================
function getDateKey(date) {
    return date.toISOString().split('T')[0];
}

function previousDay() {
    selectedDate.setDate(selectedDate.getDate() - 1);
    updateDashboardUI();
    loadDayData();
}

function nextDay() {
    selectedDate.setDate(selectedDate.getDate() + 1);
    updateDashboardUI();
    loadDayData();
}

function goToday() {
    selectedDate = new Date();
    currentDate = new Date();
    updateDashboardUI();
    loadDayData();
}

function handleDateChange(e) {
    selectedDate = new Date(e.target.value);
    loadDayData();
    updateDashboardUI();
}

function updateDashboardUI() {
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('dateDisplay').textContent = selectedDate.toLocaleDateString('en-US', dateOptions);
    document.getElementById('selectedDate').valueAsDate = selectedDate;
    document.getElementById('userDisplay').textContent = currentUser.name;
    document.getElementById('sidebarName').textContent = currentUser.name;
    document.getElementById('sidebarEmail').textContent = currentUser.email;
}

// ==================== MOOD TRACKING ====================
function handleMoodSelection(e) {
    const mood = e.target.closest('.mood-btn').dataset.mood;
    const dateKey = getDateKey(selectedDate);

    // Update tracker data
    if (!trackerData[dateKey]) {
        trackerData[dateKey] = createEmptyDayData();
    }
    trackerData[dateKey].mood = mood;

    // Update UI
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    e.target.closest('.mood-btn').classList.add('selected');

    // Update message
    const messages = {
        excellent: '🎉 Awesome! Keep that energy going!',
        good: '😊 Great! You\'re doing amazing!',
        neutral: '😌 That\'s okay. Every day is progress!',
        bad: '💪 Tough day, but you\'ve got this!',
        terrible: '🤗 Hang in there! Tomorrow is a new chance!'
    };
    document.getElementById('moodDisplay').textContent = messages[mood];

    // Save to localStorage
    saveToLocalStorage(dateKey);
}

// ==================== PROGRESS TRACKING ====================
function updateProgress() {
    const steps = parseInt(document.getElementById('stepsInput').value) || 0;
    const water = parseFloat(document.getElementById('waterInput').value) || 0;
    const calories = parseInt(document.getElementById('caloriesInput').value) || 0;
    const sleep = parseFloat(document.getElementById('sleepInput').value) || 0;

    // Update progress bars
    updateProgressBar('stepsProgress', steps, 10000);
    updateProgressBar('waterProgress', water, 8);
    updateProgressBar('caloriesProgress', calories, 500);
    updateProgressBar('sleepProgress', sleep, 8);

    // Update text displays
    document.getElementById('stepsText').textContent = `${steps} / 10000 steps`;
    document.getElementById('waterText').textContent = `${water} / 8 glasses`;
    document.getElementById('caloriesText').textContent = `${calories} / 500 kcal`;
    document.getElementById('sleepText').textContent = `${sleep} / 8 hours`;
}

function updateProgressBar(elementId, current, max) {
    const percentage = Math.min((current / max) * 100, 100);
    document.getElementById(elementId).style.width = percentage + '%';
}

// ==================== DATA MANAGEMENT ====================
function createEmptyDayData() {
    return {
        steps: 0,
        water: 0,
        calories: 0,
        sleep: 0,
        mood: null,
        notes: ''
    };
}

async function loadDayData() {
    const dateKey = getDateKey(selectedDate);

    // Try to load from server first
    try {
        const response = await fetch(`${API_URL}/tracker/getDay?user_id=${currentUser.id}&date_key=${dateKey}`);
        const data = await response.json();
        trackerData[dateKey] = data;
    } catch (error) {
        console.log('Using localStorage');
    }

    // Load from localStorage if available
    const stored = localStorage.getItem(`tracker_${currentUser.id}_${dateKey}`);
    if (stored) {
        trackerData[dateKey] = JSON.parse(stored);
    }

    // Create empty data if doesn't exist
    if (!trackerData[dateKey]) {
        trackerData[dateKey] = createEmptyDayData();
    }

    // Load habits for this date
    loadTodayHabits();
    renderHabits();
    
    displayDayData();
}

function displayDayData() {
    const dateKey = getDateKey(selectedDate);
    const data = trackerData[dateKey];

    // Set inputs
    document.getElementById('stepsInput').value = data.steps || '';
    document.getElementById('waterInput').value = data.water || '';
    document.getElementById('caloriesInput').value = data.calories || '';
    document.getElementById('sleepInput').value = data.sleep || '';
    document.getElementById('notesInput').value = data.notes || '';

    // Set mood
    if (data.mood) {
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.classList.remove('selected');
            if (btn.dataset.mood === data.mood) {
                btn.classList.add('selected');
            }
        });
        const messages = {
            excellent: '🎉 Awesome! Keep that energy going!',
            good: '😊 Great! You\'re doing amazing!',
            neutral: '😌 That\'s okay. Every day is progress!',
            bad: '💪 Tough day, but you\'ve got this!',
            terrible: '🤗 Hang in there! Tomorrow is a new chance!'
        };
        document.getElementById('moodDisplay').textContent = messages[data.mood];
    } else {
        document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('selected'));
        document.getElementById('moodDisplay').textContent = '';
    }

    updateProgress();
}

async function saveDay() {
    const dateKey = getDateKey(selectedDate);
    const data = {
        steps: parseInt(document.getElementById('stepsInput').value) || 0,
        water: parseFloat(document.getElementById('waterInput').value) || 0,
        calories: parseInt(document.getElementById('caloriesInput').value) || 0,
        sleep: parseFloat(document.getElementById('sleepInput').value) || 0,
        notes: document.getElementById('notesInput').value,
        mood: trackerData[dateKey]?.mood || null
    };

    trackerData[dateKey] = data;

    // Save to localStorage
    saveToLocalStorage(dateKey);

    // Try to sync with server
    try {
        await fetch(`${API_URL}/tracker/saveDay`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: currentUser.id,
                date_key: dateKey,
                data: data
            })
        });
    } catch (error) {
        console.log('Offline - saved locally');
    }

    alert('✅ Day saved successfully!');
}

function saveToLocalStorage(dateKey) {
    localStorage.setItem(`tracker_${currentUser.id}_${dateKey}`, JSON.stringify(trackerData[dateKey]));
}

// ==================== STATISTICS ====================
function setDefaultStatsRange() {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    document.getElementById('statsStartDate').valueAsDate = startDate;
    document.getElementById('statsEndDate').valueAsDate = endDate;
}

async function loadStats() {
    const startDate = document.getElementById('statsStartDate').value;
    const endDate = document.getElementById('statsEndDate').value;

    if (!startDate || !endDate) {
        alert('Please select a date range');
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/tracker/stats?user_id=${currentUser.id}&start_date=${startDate}&end_date=${endDate}`
        );
        const stats = await response.json();
        displayStats(stats);
    } catch (error) {
        // Calculate stats from localStorage
        const stats = calculateStatsFromStorage(startDate, endDate);
        displayStats(stats);
    }
}

function calculateStatsFromStorage(startDate, endDate) {
    let totalSteps = 0, totalWater = 0, totalCalories = 0, totalSleep = 0;
    let count = 0;
    const moodCounts = { excellent: 0, good: 0, neutral: 0, bad: 0, terrible: 0 };

    const current = new Date(startDate);
    const end = new Date(endDate);

    while (current <= end) {
        const dateKey = getDateKey(current);
        const stored = localStorage.getItem(`tracker_${currentUser.id}_${dateKey}`);

        if (stored) {
            const data = JSON.parse(stored);
            totalSteps += data.steps || 0;
            totalWater += data.water || 0;
            totalCalories += data.calories || 0;
            totalSleep += data.sleep || 0;
            if (data.mood) moodCounts[data.mood]++;
            count++;
        }

        current.setDate(current.getDate() + 1);
    }

    return {
        avg_steps: count > 0 ? Math.round(totalSteps / count) : 0,
        avg_water: count > 0 ? (totalWater / count).toFixed(2) : 0,
        avg_calories: count > 0 ? Math.round(totalCalories / count) : 0,
        avg_sleep: count > 0 ? (totalSleep / count).toFixed(2) : 0,
        mood_counts: moodCounts
    };
}

function displayStats(stats) {
    document.getElementById('statsSteps').textContent = stats.avg_steps;
    document.getElementById('statsWater').textContent = stats.avg_water + ' glasses';
    document.getElementById('statsCalories').textContent = stats.avg_calories + ' kcal';
    document.getElementById('statsSleep').textContent = stats.avg_sleep + ' hours';

    document.getElementById('moodExcellent').textContent = stats.mood_counts.excellent;
    document.getElementById('moodGood').textContent = stats.mood_counts.good;
    document.getElementById('moodNeutral').textContent = stats.mood_counts.neutral;
    document.getElementById('moodBad').textContent = stats.mood_counts.bad;
    document.getElementById('moodTerrible').textContent = stats.mood_counts.terrible;
}

// ==================== HABITS MANAGEMENT ====================
function loadHabits() {
    const stored = localStorage.getItem(`habits_${currentUser.id}`);
    if (stored) {
        allHabits = JSON.parse(stored);
    } else {
        allHabits = [];
    }
    renderHabits();
}

function renderHabits() {
    const dateKey = getDateKey(selectedDate);
    const container = document.getElementById('dailyHabitsList');
    
    if (allHabits.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 20px;">No habits yet. Add one to get started!</p>';
        return;
    }

    // Load today's habit completion status
    if (!todayHabits[dateKey]) {
        todayHabits[dateKey] = {};
        allHabits.forEach(habit => {
            todayHabits[dateKey][habit.id] = false;
        });
    }

    container.innerHTML = allHabits.map(habit => `
        <div class="habit-item ${todayHabits[dateKey][habit.id] ? 'completed' : ''}">
            <input type="checkbox" class="habit-checkbox" 
                ${todayHabits[dateKey][habit.id] ? 'checked' : ''}
                onchange="toggleHabit('${habit.id}')">
            <div class="habit-info">
                <div class="habit-name">${habit.name}</div>
                <span class="habit-category">${habit.category}</span>
            </div>
            <button class="habit-delete" onclick="deleteHabit('${habit.id}')">Delete</button>
        </div>
    `).join('');

    updateHabitStats(dateKey);
}

function toggleHabit(habitId) {
    const dateKey = getDateKey(selectedDate);
    if (!todayHabits[dateKey]) todayHabits[dateKey] = {};
    todayHabits[dateKey][habitId] = !todayHabits[dateKey][habitId];
    
    // Save to localStorage
    localStorage.setItem(`habits_${currentUser.id}_${dateKey}`, JSON.stringify(todayHabits[dateKey]));
    updateHabitStats(dateKey);
}

function deleteHabit(habitId) {
    if (confirm('Delete this habit?')) {
        allHabits = allHabits.filter(h => h.id !== habitId);
        localStorage.setItem(`habits_${currentUser.id}`, JSON.stringify(allHabits));
        renderHabits();
    }
}

function toggleAddHabitForm() {
    document.getElementById('addHabitForm').classList.toggle('hidden');
    document.getElementById('newHabitInput').focus();
}

function addHabit() {
    const name = document.getElementById('newHabitInput').value.trim();
    const category = document.getElementById('newHabitCategory').value;

    if (!name) {
        alert('Please enter a habit name');
        return;
    }

    const newHabit = {
        id: Date.now().toString(),
        name,
        category,
        createdAt: new Date().toISOString()
    };

    allHabits.push(newHabit);
    localStorage.setItem(`habits_${currentUser.id}`, JSON.stringify(allHabits));
    
    document.getElementById('newHabitInput').value = '';
    toggleAddHabitForm();
    renderHabits();
}

function handleHabitSearch(e) {
    const query = e.target.value.trim().toLowerCase();
    const resultsDiv = document.getElementById('habitSearchResults');

    if (!query) {
        resultsDiv.classList.add('hidden');
        return;
    }

    // Search in suggestion database and user's habits
    const suggestions = suggestionDatabase.filter(h => 
        h.name.toLowerCase().includes(query) &&
        !allHabits.some(uh => uh.name.toLowerCase() === h.name.toLowerCase())
    );

    if (suggestions.length === 0) {
        resultsDiv.classList.add('hidden');
        return;
    }

    resultsDiv.innerHTML = suggestions.map(suggestion => `
        <div class="search-result-item" onclick="quickAddHabit('${suggestion.name}', '${suggestion.category}')">
            <strong>${suggestion.name}</strong>
            <div style="font-size: 0.875rem; color: var(--text-secondary);">${getCategoryEmoji(suggestion.category)} ${suggestion.category}</div>
        </div>
    `).join('');

    resultsDiv.classList.remove('hidden');
}

function quickAddHabit(name, category) {
    const newHabit = {
        id: Date.now().toString(),
        name,
        category,
        createdAt: new Date().toISOString()
    };

    allHabits.push(newHabit);
    localStorage.setItem(`habits_${currentUser.id}`, JSON.stringify(allHabits));
    
    document.getElementById('habitSearch').value = '';
    document.getElementById('habitSearchResults').classList.add('hidden');
    renderHabits();
}

function getCategoryEmoji(category) {
    const emojis = {
        health: '🏃',
        study: '📚',
        wellness: '🧘',
        productivity: '⚡',
        other: '✨'
    };
    return emojis[category] || '✨';
}

function updateHabitStats(dateKey) {
    if (!todayHabits[dateKey]) {
        document.getElementById('habitStats').classList.add('hidden');
        return;
    }

    const completed = Object.values(todayHabits[dateKey]).filter(v => v).length;
    const total = allHabits.length;

    if (total > 0) {
        const percentage = (completed / total) * 100;
        document.getElementById('habitStats').classList.remove('hidden');
        document.getElementById('habitCompletion').textContent = `${completed} / ${total} habits completed`;
        document.getElementById('habitProgressFill').style.width = percentage + '%';
    }
}

function loadTodayHabits() {
    const dateKey = getDateKey(selectedDate);
    const stored = localStorage.getItem(`habits_${currentUser.id}_${dateKey}`);
    
    if (stored) {
        todayHabits[dateKey] = JSON.parse(stored);
    } else {
        todayHabits[dateKey] = {};
        allHabits.forEach(habit => {
            todayHabits[dateKey][habit.id] = false;
        });
    }
}


// ==================== STREAK TEST SCRIPT ====================
// This script helps verify that the streak calculation is working correctly
// Paste this in the browser console to test

console.log('===== STREAK CALCULATION DEBUG =====');

// Test data structure
const testTracker = {
    '2026-02-04': {
        mood: 'good',
        habits: { 1: true, 2: true, 3: true, 4: false, 5: true },
        notes: 'Day 3',
        trackers: { steps: 8000, water: 6, calories: 400, sleep: 7 }
    },
    '2026-02-03': {
        mood: 'excellent',
        habits: { 1: true, 2: true, 3: true, 4: true, 5: true },
        notes: 'Day 2',
        trackers: { steps: 12000, water: 8, calories: 500, sleep: 8 }
    },
    '2026-02-02': {
        mood: 'good',
        habits: { 1: true, 2: false, 3: true, 4: true, 5: false },
        notes: 'Day 1',
        trackers: { steps: 5000, water: 4, calories: 300, sleep: 6 }
    }
};

function getDateKey(dateObj) {
    return dateObj.toISOString().split('T')[0];
}

function hasDayData(dateKey, trackerData) {
    const data = trackerData[dateKey];
    if (!data) return false;
    
    // Check for any completed habits
    if (data.habits && Object.keys(data.habits).length > 0) {
        const completedHabits = Object.values(data.habits).filter(v => v === true).length;
        if (completedHabits > 0) {
            console.log(`✓ ${dateKey} has ${completedHabits} completed habits`);
            return true;
        }
    }
    
    // Check for mood
    if (data.mood) {
        console.log(`✓ ${dateKey} has mood: ${data.mood}`);
        return true;
    }
    
    // Check for tracker data
    if (data.trackers && typeof data.trackers === 'object') {
        const { steps = 0, water = 0, calories = 0, sleep = 0 } = data.trackers;
        if (steps > 0 || water > 0 || calories > 0 || sleep > 0) {
            console.log(`✓ ${dateKey} has tracker data`);
            return true;
        }
    }
    
    console.log(`✗ ${dateKey} has NO data`);
    return false;
}

function calculateStreak(trackerData) {
    const today = new Date();
    let streakDays = 0;
    let currentCheckDate = new Date(today);
    
    console.log(`\nStarting streak calculation from ${getDateKey(today)}...`);
    
    while (true) {
        const dateKey = getDateKey(currentCheckDate);
        const hasData = hasDayData(dateKey, trackerData);
        
        if (hasData) {
            streakDays++;
            console.log(`  Day ${streakDays}: ${dateKey} ✓`);
            currentCheckDate.setDate(currentCheckDate.getDate() - 1);
        } else {
            console.log(`  Streak broken at ${dateKey} ✗`);
            break;
        }
    }
    
    return streakDays;
}

// Run tests
console.log('\n--- Test 1: With test data ---');
const streak = calculateStreak(testTracker);
console.log(`\nFinal streak: ${streak} days`);

console.log('\n--- Test 2: With your actual tracker data ---');
console.log('Checking your current tracker data...');
console.log('tracker =', window.tracker);
console.log('\nCalculating actual streak...');
const actualStreak = calculateStreak(window.tracker || {});
console.log(`\nYour current streak: ${actualStreak} days`);

// Display all tracked dates
console.log('\n--- All tracked dates in your tracker ---');
Object.entries(window.tracker || {}).forEach(([dateKey, data]) => {
    if (hasDayData(dateKey, window.tracker)) {
        console.log(`📅 ${dateKey}:`, data);
    }
});

console.log('\n===== DEBUG COMPLETE =====');

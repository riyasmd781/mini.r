// ==================== PERCENTAGE UPDATE TEST ====================
// Paste this in your browser console to test and fix percentage display

console.log('===== PERCENTAGE TEST =====');

function testPercentageDisplay() {
    console.log('\n--- Checking Elements ---');
    
    const elements = [
        'stepsInput', 'stepsProgress', 'stepsPercentage',
        'waterInput', 'waterProgress', 'waterPercentage',
        'caloriesInput', 'caloriesProgress', 'caloriesPercentage',
        'sleepInput', 'sleepProgress', 'sleepPercentage'
    ];
    
    elements.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            console.log(`✓ ${id} found:`, element);
        } else {
            console.log(`✗ ${id} NOT FOUND`);
        }
    });
    
    console.log('\n--- Checking Event Listeners ---');
    const inputs = ['stepsInput', 'waterInput', 'caloriesInput', 'sleepInput'];
    inputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            console.log(`Checking ${id}...`);
            input.addEventListener('input', () => {
                console.log(`${id} changed!`);
            });
        }
    });
    
    console.log('\n--- Manual Test: Setting Steps Value ---');
    const stepsInput = document.getElementById('stepsInput');
    if (stepsInput) {
        // Set value and trigger input event
        stepsInput.value = '5000';
        stepsInput.dispatchEvent(new Event('input', { bubbles: true }));
        stepsInput.dispatchEvent(new Event('change', { bubbles: true }));
        
        console.log('Set stepsInput to 5000');
        console.log('stepsPercentage text:', document.getElementById('stepsPercentage')?.textContent);
        console.log('stepsProgress width:', document.getElementById('stepsProgress')?.style.width);
    }
    
    console.log('\n--- Calling updateTrackerProgress Directly ---');
    if (window.updateTrackerProgress) {
        updateTrackerProgress();
        console.log('Called updateTrackerProgress()');
        console.log('stepsPercentage text:', document.getElementById('stepsPercentage')?.textContent);
        console.log('stepsProgress width:', document.getElementById('stepsProgress')?.style.width);
    }
}

// Run the test
testPercentageDisplay();

console.log('\n===== TEST COMPLETE =====');

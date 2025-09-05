// Game constants
const COLORS = [
    '#e74c3c', // Red
    '#3498db', // Blue
    '#2ecc71', // Green
    '#f1c40f', // Yellow
    '#9b59b6', // Purple
    '#e67e22', // Orange
    '#1abc9c', // Teal
    '#95a5a6'  // Gray
];

// Functions to save and load game progress
function saveGameProgress() {
    const gameProgress = {
        level: gameState.level,
        score: gameState.score,
        levelScores: gameState.levelScores
    };
    try {
        localStorage.setItem('waterSortProgress', JSON.stringify(gameProgress));
        console.log("Game progress saved: Level " + gameState.level);
    } catch (e) {
        console.error("Could not save game progress: ", e);
    }
}

function loadGameProgress() {
    try {
        const savedProgress = localStorage.getItem('waterSortProgress');
        if (savedProgress) {
            const progress = JSON.parse(savedProgress);
            return {
                level: progress.level || 1,
                score: progress.score || 0,
                levelScores: progress.levelScores || {}
            };
        }
    } catch (e) {
        console.error("Could not load game progress: ", e);
    }
    return null;
}

// Game state
let gameState = {
    tubes: [],
    selectedTubeIndex: null,
    moves: 0,
    level: 1,
    maxLevels: 10,
    tubeCapacity: 4,
    emptyTubes: 2,
    colorCount: 4,
    hintsRemaining: 3,  // Number of hints available per level
    maxHints: 3,        // Maximum hints per level
    soundEnabled: true, // Sound effects enabled
    musicEnabled: true, // Background music enabled
    score: 0,           // Total score across all levels
    levelScores: {}     // Scores for each completed level
};

// DOM elements
const welcomeScreen = document.getElementById('welcome-screen');
const gameContainer = document.getElementById('game-container');
const startButton = document.getElementById('start-btn');
const tubesContainer = document.getElementById('tubes-container');
const levelDisplay = document.getElementById('level');
const movesDisplay = document.getElementById('moves');
const scoreDisplay = document.getElementById('score');
const messageDisplay = document.getElementById('message');
const restartButton = document.getElementById('restart-btn');
const newGameButton = document.getElementById('new-game-btn');

// Bottom control elements
const bottomHintIcon = document.getElementById('bottom-hint-icon');
const bottomHintCount = document.getElementById('bottom-hint-count');
const previewIcon = document.getElementById('preview-icon');
// We'll use the bottom hint icon as our main hint button now
const hintButton = bottomHintIcon; // Keeping this variable for compatibility with existing code

// Navigation and settings elements
const backIcon = document.getElementById('back-icon');
const settingsIcon = document.getElementById('settings-icon');
const settingsMenu = document.getElementById('settings-menu');
const closeSettingsBtn = document.getElementById('close-settings-btn');

// Sound elements
const pourSound = document.getElementById('pour-sound');
const completeSound = document.getElementById('complete-sound');
const celebrationSound = document.getElementById('celebration-sound');
const clickSound = document.getElementById('click-sound');
const errorSound = document.getElementById('error-sound');
const soundToggle = document.getElementById('sound-toggle');
const musicToggle = document.getElementById('music-toggle');

// Initialize game
function initGame() {
    // Update level display
    levelDisplay.textContent = gameState.level;
    movesDisplay.textContent = gameState.moves;
    scoreDisplay.textContent = gameState.score;
    
    // Calculate number of colors based on level
    gameState.colorCount = Math.min(4 + Math.floor(gameState.level / 2), COLORS.length);
    
    // Calculate number of empty tubes based on level
    gameState.emptyTubes = Math.max(2, 3 - Math.floor(gameState.level / 3));
    
    // Reset hints for the level
    gameState.hintsRemaining = gameState.maxHints;
    updateHintButton();
    
    // Create tubes
    createTubes();
    
    // Render tubes
    renderTubes();
}

// Start the game
function startGame() {
    try {
        console.log("Starting game...");
        
        // Check if elements exist
        if (!welcomeScreen || !gameContainer) {
            console.error("Critical game container elements missing!");
            alert("Error: Game containers not found. Please refresh the page.");
            return;
        }
        
        welcomeScreen.style.display = 'none';
        gameContainer.style.display = 'block';
        
        // Show the back button when in game
        if (backIcon) backIcon.style.visibility = 'visible';
        
        // Ensure settings icon remains visible
        if (settingsIcon) settingsIcon.style.visibility = 'visible';
        
        initGame();
        
        // Show helpful message for first level
        if (gameState.level === 1) {
            showMessage('Notice the two pre-filled bottles! Your goal is to make all bottles look like these.', 5000);
        }
        
        console.log("Game started successfully");
    } catch (error) {
        console.error("Error starting game:", error);
        alert("There was an error starting the game. Please refresh the page and try again.");
    }
}

// Create tubes with water segments
function createTubes() {
    // Reset game state
    gameState.tubes = [];
    gameState.selectedTubeIndex = null;
    gameState.moves = 0;
    movesDisplay.textContent = '0';
    
    // If it's the first level, create a special setup with some pre-solved tubes
    if (gameState.level === 1) {
        // Create one pre-solved tube with the same color
        const solvedTube = Array(gameState.tubeCapacity).fill(0); // First color (red)
        gameState.tubes.push(solvedTube);
        
        // Create another pre-solved tube with a different color
        const anotherSolvedTube = Array(gameState.tubeCapacity).fill(1); // Second color (blue)
        gameState.tubes.push(anotherSolvedTube);
        
        // Create tubes with mixed colors for the rest
        for (let i = 2; i < gameState.colorCount; i++) {
            const tube = Array(gameState.tubeCapacity).fill(i);
            gameState.tubes.push(tube);
        }
        
        // Create empty tubes
        for (let i = 0; i < gameState.emptyTubes; i++) {
            gameState.tubes.push(Array(gameState.tubeCapacity).fill(-1));
        }
        
        // Only shuffle the non-solved tubes (starting from index 2)
        shuffleSelectedTubes(2);
    } else {
        // For other levels, create filled tubes
        for (let i = 0; i < gameState.colorCount; i++) {
            const tube = Array(gameState.tubeCapacity).fill(i);
            gameState.tubes.push(tube);
        }
        
        // Create empty tubes
        for (let i = 0; i < gameState.emptyTubes; i++) {
            gameState.tubes.push(Array(gameState.tubeCapacity).fill(-1));
        }
        
        // Shuffle all tubes
        shuffleTubes();
    }
}

// Shuffle the water segments in the tubes
function shuffleTubes() {
    // Create a flat array of all colored segments
    let allSegments = [];
    for (let i = 0; i < gameState.colorCount; i++) {
        for (let j = 0; j < gameState.tubeCapacity; j++) {
            allSegments.push(i);
        }
    }
    
    // Shuffle all segments
    allSegments = shuffleArray(allSegments);
    
    // Distribute segments among tubes
    let segmentIndex = 0;
    for (let i = 0; i < gameState.colorCount; i++) {
        for (let j = 0; j < gameState.tubeCapacity; j++) {
            gameState.tubes[i][j] = allSegments[segmentIndex++];
        }
    }
    
    // Ensure tubes are not already sorted
    let alreadySorted = true;
    for (let i = 0; i < gameState.colorCount; i++) {
        const firstColor = gameState.tubes[i][0];
        for (let j = 1; j < gameState.tubeCapacity; j++) {
            if (gameState.tubes[i][j] !== firstColor) {
                alreadySorted = false;
                break;
            }
        }
        if (!alreadySorted) break;
    }
    
    // If tubes are already sorted, shuffle again
    if (alreadySorted) {
        shuffleTubes();
    }
}

// Shuffle only selected tubes starting from startIndex
function shuffleSelectedTubes(startIndex) {
    // Count how many tubes we need to shuffle
    const tubesCountToShuffle = gameState.colorCount - startIndex;
    
    if (tubesCountToShuffle <= 0) return; // Nothing to shuffle
    
    // Create a flat array of segments for tubes that need to be shuffled
    let segmentsToShuffle = [];
    for (let i = startIndex; i < gameState.colorCount; i++) {
        for (let j = 0; j < gameState.tubeCapacity; j++) {
            segmentsToShuffle.push(gameState.tubes[i][j]);
        }
    }
    
    // Shuffle these segments
    segmentsToShuffle = shuffleArray(segmentsToShuffle);
    
    // Distribute shuffled segments back to tubes
    let segmentIndex = 0;
    for (let i = startIndex; i < gameState.colorCount; i++) {
        for (let j = 0; j < gameState.tubeCapacity; j++) {
            gameState.tubes[i][j] = segmentsToShuffle[segmentIndex++];
        }
    }
    
    // Check if any tube is still sorted with its original color
    let needsReshuffle = false;
    for (let i = startIndex; i < gameState.colorCount; i++) {
        const expectedColor = i;
        let isSorted = true;
        for (let j = 0; j < gameState.tubeCapacity; j++) {
            if (gameState.tubes[i][j] !== expectedColor) {
                isSorted = false;
                break;
            }
        }
        if (isSorted) {
            needsReshuffle = true;
            break;
        }
    }
    
    // If any tube is still sorted with its original color, shuffle again
    if (needsReshuffle) {
        shuffleSelectedTubes(startIndex);
    }
}

// Shuffle an array (Fisher-Yates algorithm)
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Render tubes on the screen
function renderTubes() {
    // Clear tubes container
    tubesContainer.innerHTML = '';
    
    // Create tube elements
    gameState.tubes.forEach((tube, tubeIndex) => {
        const tubeElement = document.createElement('div');
        tubeElement.className = 'tube';
        if (gameState.selectedTubeIndex === tubeIndex) {
            tubeElement.classList.add('selected');
        }
        
        // Add click event
        tubeElement.addEventListener('click', () => handleTubeClick(tubeIndex));
        
        // Render water segments in tube - Note: We're rendering them from bottom (0) to top (3)
        for (let i = 0; i < tube.length; i++) {
            const colorIndex = tube[i];
            if (colorIndex >= 0) {
                const segmentElement = document.createElement('div');
                segmentElement.className = 'water-segment';
                segmentElement.style.backgroundColor = COLORS[colorIndex];
                // Position from bottom: 0% for bottom segment (i=0), 25%, 50%, 75% for top segment (i=3)
                segmentElement.style.bottom = `${i * 25}%`;
                segmentElement.style.height = '25%';
                tubeElement.appendChild(segmentElement);
            }
        }
        
        tubesContainer.appendChild(tubeElement);
    });
}

// Handle tube click
function handleTubeClick(tubeIndex) {
    // Play click sound on any tube interaction
    playClickSound();
    
    // If no tube is selected, select this tube if it's not empty
    if (gameState.selectedTubeIndex === null) {
        // Check if the tube has at least one colored segment
        if (hasWater(gameState.tubes[tubeIndex])) {
            gameState.selectedTubeIndex = tubeIndex;
            renderTubes();
        } else {
            playErrorSound();
            showMessage("Can't select an empty tube");
        }
    } 
    // If the selected tube is clicked again, deselect it
    else if (gameState.selectedTubeIndex === tubeIndex) {
        gameState.selectedTubeIndex = null;
        renderTubes();
    } 
    // Try to pour water from selected tube to this tube
    else {
        const sourceIndex = gameState.selectedTubeIndex;
        const targetIndex = tubeIndex;
        
        if (canPourWater(sourceIndex, targetIndex)) {
            pourWater(sourceIndex, targetIndex);
            gameState.selectedTubeIndex = null;
            gameState.moves++;
            movesDisplay.textContent = gameState.moves;
            renderTubes();
            
            // Check if level is completed
            if (isLevelCompleted()) {
                handleLevelComplete();
            }
        } else {
            playErrorSound();
            showMessage("Can't pour water here");
        }
    }
}

// Check if a tube has water (at least one colored segment)
function hasWater(tube) {
    return tube.some(segment => segment !== -1);
}

// Check if water can be poured from source tube to target tube
function canPourWater(sourceIndex, targetIndex) {
    const sourceTube = gameState.tubes[sourceIndex];
    const targetTube = gameState.tubes[targetIndex];
    
    // Find the top water segment in source tube (highest index with water)
    let sourceTopIndex = -1;
    for (let i = gameState.tubeCapacity - 1; i >= 0; i--) {
        if (sourceTube[i] !== -1) {
            sourceTopIndex = i;
            break;
        }
    }
    
    // If source tube is empty, cannot pour
    if (sourceTopIndex === -1) {
        return false;
    }
    
    // Find the top empty space in target tube (lowest index that's empty)
    let targetEmptyIndex = -1;
    for (let i = 0; i < gameState.tubeCapacity; i++) {
        if (targetTube[i] === -1) {
            targetEmptyIndex = i;
            break;
        }
    }
    
    // If target tube is full, cannot pour
    if (targetEmptyIndex === -1) {
        return false;
    }
    
    // Get the color of the top water segment in source tube
    const sourceColor = sourceTube[sourceTopIndex];
    
    // Check if target tube is empty or has same color water at the top
    const isTargetEmpty = targetTube.every(segment => segment === -1);
    
    if (isTargetEmpty) {
        return true; // Can pour into empty tube
    }
    
    // If target is not empty, check if the top color matches
    // We need the highest index with water in the target tube
    let targetTopColorIndex = -1;
    for (let i = gameState.tubeCapacity - 1; i >= 0; i--) {
        if (targetTube[i] !== -1) {
            targetTopColorIndex = i;
            break;
        }
    }
    
    // Check if colors match
    return sourceColor === targetTube[targetTopColorIndex];
}

// Pour water from source tube to target tube
function pourWater(sourceIndex, targetIndex) {
    const sourceTube = gameState.tubes[sourceIndex];
    const targetTube = gameState.tubes[targetIndex];
    
    // Find the top water segment in source tube (highest index with water)
    let sourceTopIndex = -1;
    for (let i = gameState.tubeCapacity - 1; i >= 0; i--) {
        if (sourceTube[i] !== -1) {
            sourceTopIndex = i;
            break;
        }
    }
    
    // Find the first empty space in target tube (lowest index that's empty)
    let targetEmptyIndex = -1;
    for (let i = 0; i < gameState.tubeCapacity; i++) {
        if (targetTube[i] === -1) {
            targetEmptyIndex = i;
            break;
        }
    }
    
    // Get the color of the source segment
    const color = sourceTube[sourceTopIndex];
    
    // Pour as many segments of the same color as possible
    let count = 0;
    while (sourceTopIndex >= 0 && targetEmptyIndex < gameState.tubeCapacity && 
           sourceTube[sourceTopIndex] === color && targetTube[targetEmptyIndex] === -1) {
        targetTube[targetEmptyIndex] = color;
        sourceTube[sourceTopIndex] = -1;
        sourceTopIndex--;
        targetEmptyIndex++;
        count++;
    }
    
    // Play the pour sound effect
    playPourSound();
    
    // Show an animation effect - CSS will handle the transition
    const tubes = document.querySelectorAll('.tube');
    tubes[targetIndex].classList.add('receiving');
    setTimeout(() => {
        tubes[targetIndex].classList.remove('receiving');
    }, 500);
}

// Check if level is completed
function isLevelCompleted() {
    for (const tube of gameState.tubes) {
        // Skip empty tubes
        if (tube.every(segment => segment === -1)) {
            continue;
        }
        
        // Check if all segments in the tube are the same color
        const firstColor = tube[0];
        if (firstColor === -1 || tube.some(segment => segment !== -1 && segment !== firstColor)) {
            return false;
        }
    }
    return true;
}

// Handle level completion
function handleLevelComplete() {
    // Play completion sounds
    playCompleteSound();
    
    // Calculate level score
    const baseScore = 1000;
    const movePenalty = 10;
    const levelScore = Math.max(baseScore - (gameState.moves * movePenalty), 100);
    
    // Store the level score
    gameState.levelScores[gameState.level] = levelScore;
    
    // Update total score
    gameState.score += levelScore;
    
    // Update score display
    scoreDisplay.textContent = gameState.score;
    
    // Save progress when completing a level
    saveGameProgress();
    
    // Create a level complete overlay
    const overlay = document.createElement('div');
    overlay.className = 'level-complete-overlay';
    
    // Create the congratulatory content
    const content = document.createElement('div');
    content.className = 'level-complete-content';
    
    // Add congratulatory text
    const heading = document.createElement('h2');
    heading.textContent = `Level ${gameState.level} Complete!`;
    heading.className = 'level-complete-heading';
    
    const subtext = document.createElement('p');
    subtext.textContent = gameState.level < gameState.maxLevels ? 
        `Moves used: ${gameState.moves} | Level Score: ${levelScore}` : 
        'Congratulations! You completed all levels!';
    subtext.className = 'level-complete-subtext';
    
    // Create the continue button
    const continueBtn = document.createElement('button');
    continueBtn.textContent = gameState.level < gameState.maxLevels ? 
        'Continue to Next Level' : 
        'Play Again';
    continueBtn.className = 'level-complete-button';
    
    // Add elements to the content container
    content.appendChild(heading);
    content.appendChild(subtext);
    content.appendChild(continueBtn);
    
    // Add content to overlay
    overlay.appendChild(content);
    
    // Add the overlay to the body
    document.body.appendChild(overlay);
    
    // Add a slight delay before showing the celebration animation and playing celebration sound
    setTimeout(() => {
        // Create a visual celebration effect
        createCelebrationEffect();
        
        // Play celebration sound
        playCelebrationSound();
    }, 300);
    
    // Event listener for the continue button
    continueBtn.addEventListener('click', () => {
        playClickSound();
        document.body.removeChild(overlay);
        
        if (gameState.level < gameState.maxLevels) {
            gameState.level++;
            gameState.moves = 0;
            gameState.hintsRemaining = gameState.maxHints; // Reset hints for next level
            
            // Save progress as player advances to next level
            saveGameProgress();
            
            initGame();
        } else {
            // Game completed - optionally reset or keep at max level
            const keepProgress = confirm("Congratulations on completing all levels! Would you like to keep your progress for future games?");
            
            if (!keepProgress) {
                gameState.level = 1;
                gameState.moves = 0;
                saveGameProgress();
            }
            
            initGame();
        }
    });
}

// Create a celebration visual effect
function createCelebrationEffect() {
    // Create a container for the celebration animation
    const celebrationContainer = document.createElement('div');
    celebrationContainer.className = 'celebration-container';
    
    // Create confetti particles
    for (let i = 0; i < 100; i++) {
        const particle = document.createElement('div');
        particle.className = 'celebration-particle';
        
        // Randomize particle properties
        const size = Math.random() * 10 + 5;
        const colorIndex = Math.floor(Math.random() * COLORS.length);
        const left = Math.random() * 100;
        const animationDuration = Math.random() * 2 + 1;
        
        // Set particle styles
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.backgroundColor = COLORS[colorIndex];
        particle.style.left = left + '%';
        particle.style.animationDuration = animationDuration + 's';
        particle.style.animationDelay = Math.random() * 0.5 + 's';
        
        // Randomly select particle type (circle, square, or star)
        const particleType = Math.floor(Math.random() * 3);
        switch (particleType) {
            case 0:
                particle.style.borderRadius = '50%'; // Circle
                break;
            case 1:
                particle.style.borderRadius = '0'; // Square
                break;
            case 2:
                particle.className += ' star-particle'; // Star
                break;
        }
        
        celebrationContainer.appendChild(particle);
    }
    
    // Create additional sparkle elements
    for (let i = 0; i < 30; i++) {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle-particle';
        
        // Randomize sparkle properties
        const left = Math.random() * 100;
        const top = Math.random() * 100;
        const delay = Math.random() * 2;
        
        sparkle.style.left = left + '%';
        sparkle.style.top = top + '%';
        sparkle.style.animationDelay = delay + 's';
        
        celebrationContainer.appendChild(sparkle);
    }
    
    // Add the celebration container to the body
    document.body.appendChild(celebrationContainer);
    
    // Remove the celebration effect after animation completes
    setTimeout(() => {
        if (document.body.contains(celebrationContainer)) {
            document.body.removeChild(celebrationContainer);
        }
    }, 5000); // Extended time to see more of the celebration
}

// Display a message
function showMessage(text, duration = 3000) {
    messageDisplay.textContent = text;
    messageDisplay.style.animation = 'none';
    setTimeout(() => {
        messageDisplay.style.animation = 'fade 1s';
    }, 10);
    
    // Clear message after specified duration
    setTimeout(() => {
        messageDisplay.textContent = '';
    }, duration);
}

// Function to find a valid move for hint
function findHint() {
    // Check all possible source tubes
    for (let sourceIndex = 0; sourceIndex < gameState.tubes.length; sourceIndex++) {
        // Skip empty tubes as source
        if (!hasWater(gameState.tubes[sourceIndex])) {
            continue;
        }
        
        // Try all possible target tubes
        for (let targetIndex = 0; targetIndex < gameState.tubes.length; targetIndex++) {
            // Skip the same tube
            if (sourceIndex === targetIndex) {
                continue;
            }
            
            // Check if we can pour water from source to target
            if (canPourWater(sourceIndex, targetIndex)) {
                return { sourceIndex, targetIndex };
            }
        }
    }
    
    // No valid move found
    return null;
}

// Function to update the hint button text
function updateHintButton() {
    // Update bottom hint count
    bottomHintCount.textContent = gameState.hintsRemaining;
    
    if (gameState.hintsRemaining <= 0) {
        bottomHintIcon.classList.add('disabled');
    } else {
        bottomHintIcon.classList.remove('disabled');
    }
}

// Function to highlight tubes for hint
function showHint() {
    // Check if hints are available
    if (gameState.hintsRemaining <= 0) {
        showMessage('No hints remaining for this level', 3000);
        return;
    }
    
    // Reset any existing highlights
    clearHints();
    
    // Find a valid move
    const hint = findHint();
    
    if (hint) {
        // Use one hint
        gameState.hintsRemaining--;
        updateHintButton();
        
        // Get the tube elements
        const tubes = document.querySelectorAll('.tube');
        
        // Add hint classes to the tubes
        tubes[hint.sourceIndex].classList.add('hint-source');
        tubes[hint.targetIndex].classList.add('hint-target');
        
        // Show hint message
        showMessage('Try pouring from the flashing tube to the glowing tube', 4000);
        
        // Remove hint after 4 seconds
        setTimeout(() => {
            clearHints();
        }, 4000);
    } else {
        // Don't use a hint if no valid move was found
        showMessage('No valid moves found. Try restarting the level.', 3000);
    }
}

// Function to clear hints
function clearHints() {
    const tubes = document.querySelectorAll('.tube');
    tubes.forEach(tube => {
        tube.classList.remove('hint-source', 'hint-target');
    });
}

// Event listeners
restartButton.addEventListener('click', () => {
    playClickSound();
    createTubes();
    renderTubes();
    showMessage('Game restarted');
});

newGameButton.addEventListener('click', () => {
    playClickSound();
    
    // Ask for confirmation before starting a new game
    const confirmNewGame = confirm("Start a new game from Level 1? Your current progress will be reset.");
    
    if (confirmNewGame) {
        // Reset game state
        gameState.level = 1;
        gameState.moves = 0;
        gameState.score = 0;
        gameState.levelScores = {};
        
        // Save the reset progress
        saveGameProgress();
        
        // Initialize new game
        initGame();
    }
    showMessage('New game started');
});

// Hint icon event listener
bottomHintIcon.addEventListener('click', () => {
    playClickSound();
    showHint();
});

// Preview icon event listener
if (previewIcon) {
    previewIcon.addEventListener('click', () => {
        playClickSound();
        showPreview();
    });
} else {
    console.error("Preview icon element not found. Check your HTML structure.");
}

// We're using the same restart-btn ID for the bottom restart button,
// so no separate event listener is needed, it's already covered by restartButton

// Start button event listener
startButton.addEventListener('click', () => {
    playClickSound();
    startGame();
});

// Sound functions
function playSound(sound) {
    if (gameState.soundEnabled) {
        // Reset the sound to the beginning if it's already playing
        sound.pause();
        sound.currentTime = 0;
        sound.play().catch(e => {
            // Handle autoplay restrictions or other issues silently
            console.log('Sound play error:', e);
        });
    }
}

function playPourSound() {
    playSound(pourSound);
}

function playCompleteSound() {
    playSound(completeSound);
}

function playCelebrationSound() {
    playSound(celebrationSound);
}

function playClickSound() {
    playSound(clickSound);
}

function playErrorSound() {
    playSound(errorSound);
}

// Initialize the welcome screen when the page loads
document.addEventListener('DOMContentLoaded', () => {
    // Check if elements exist before accessing them
    if (!welcomeScreen || !gameContainer || !backIcon || !settingsIcon) {
        console.error("Critical elements not found. Check your HTML structure.");
        alert("Game error: Some elements are missing. Please refresh the page or contact support.");
        return;
    }

    // Load saved game progress
    const savedProgress = loadGameProgress();
    if (savedProgress) {
        gameState.level = savedProgress.level;
        gameState.score = savedProgress.score;
        gameState.levelScores = savedProgress.levelScores;
        console.log("Loaded saved game progress. Resuming from level: " + gameState.level);
    } else {
        console.log("No saved progress found. Starting from level 1.");
    }

    welcomeScreen.style.display = 'block';
    gameContainer.style.display = 'none';
    
    // Set initial visibility of back button (hide on welcome screen)
    backIcon.style.visibility = 'hidden';
    
    // Ensure settings icon is visible
    settingsIcon.style.visibility = 'visible';
    
    // Set up sound toggle functionality
    if (soundToggle && musicToggle) {
        soundToggle.checked = gameState.soundEnabled;
        musicToggle.checked = gameState.musicEnabled;
    }
    
    // Update the welcome screen to show the current level
    const startBtnText = document.createElement('span');
    startBtnText.textContent = gameState.level > 1 ? 
        `Continue Level ${gameState.level}` : 
        "Start Game";
    startButton.textContent = '';
    startButton.appendChild(startBtnText);
    
    if (soundToggle) {
        soundToggle.addEventListener('change', () => {
            gameState.soundEnabled = soundToggle.checked;
        });
    }
    
    if (musicToggle) {
        musicToggle.addEventListener('change', () => {
            gameState.musicEnabled = musicToggle.checked;
        });
    }
    
    // Ensure game initialization is complete
    console.log("Game initialization complete");
});

// Back button functionality
backIcon.addEventListener('click', () => {
    playClickSound();
    // If we're in the game, go back to welcome screen
    gameContainer.style.display = 'none';
    welcomeScreen.style.display = 'block';
    backIcon.style.visibility = 'hidden';
    settingsIcon.style.visibility = 'visible'; // Ensure settings icon remains visible
    
    // Save current progress before going back
    saveGameProgress();
    
    // Update the welcome screen to show the current level
    const startBtnText = document.createElement('span');
    startBtnText.textContent = gameState.level > 1 ? 
        `Continue Level ${gameState.level}` : 
        "Start Game";
    startButton.textContent = '';
    startButton.appendChild(startBtnText);
});

// Settings icon functionality
settingsIcon.addEventListener('click', () => {
    playClickSound();
    settingsMenu.style.display = 'flex';
});

// Close settings button functionality
closeSettingsBtn.addEventListener('click', () => {
    playClickSound();
    settingsMenu.style.display = 'none';
});

// Close settings when clicking outside the settings panel
settingsMenu.addEventListener('click', (e) => {
    if (e.target === settingsMenu) {
        settingsMenu.style.display = 'none';
    }
});

// Show a preview of the solution
function showPreview() {
    // Create a temporary overlay to show the solution preview
    const overlay = document.createElement('div');
    overlay.className = 'preview-overlay';
    
    const previewContent = document.createElement('div');
    previewContent.className = 'preview-content';
    
    const previewHeader = document.createElement('h2');
    previewHeader.textContent = 'Solution Preview';
    
    const previewDesc = document.createElement('p');
    previewDesc.textContent = 'Here\'s a sneak peek at what the solution will look like.';
    
    // Create a visual representation of solved tubes
    const tubesPreview = document.createElement('div');
    tubesPreview.className = 'tubes-preview';
    
    // Create solved tubes (one for each color)
    for (let i = 0; i < gameState.colorCount; i++) {
        const tube = document.createElement('div');
        tube.className = 'preview-tube';
        
        // Fill the tube with segments of the same color
        for (let j = 0; j < gameState.tubeCapacity; j++) {
            const segment = document.createElement('div');
            segment.className = 'preview-segment';
            segment.style.backgroundColor = COLORS[i];
            segment.style.bottom = `${j * 25}%`;
            tube.appendChild(segment);
        }
        
        tubesPreview.appendChild(tube);
    }
    
    // Add empty tubes preview
    for (let i = 0; i < gameState.emptyTubes; i++) {
        const tube = document.createElement('div');
        tube.className = 'preview-tube empty-tube';
        tubesPreview.appendChild(tube);
    }
    
    const closeButton = document.createElement('button');
    closeButton.textContent = 'Close Preview';
    closeButton.className = 'preview-close-btn';
    
    // Build the preview content
    previewContent.appendChild(previewHeader);
    previewContent.appendChild(previewDesc);
    previewContent.appendChild(tubesPreview);
    previewContent.appendChild(closeButton);
    
    overlay.appendChild(previewContent);
    document.body.appendChild(overlay);
    
    // Event listener for close button
    closeButton.addEventListener('click', () => {
        playClickSound();
        document.body.removeChild(overlay);
    });
    
    // Close preview when clicking outside
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            document.body.removeChild(overlay);
        }
    });
}

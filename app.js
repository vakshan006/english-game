// Persistent Game State (Mock Cloud Sync)
let allProfiles = [];
let currentProfileId = null;

let gameState = {
    id: null,
    player: {
        name: "",
        avatar: "",
        grade: 1,
        level: 1,
        xp: 0,
        resources: {
            wood: 0,
            stone: 0,
            gold: 0,
            gems: 0
        },
        answeredQuestions: [] // Track IDs of answered questions
    },
    empire: {
        library: 0, // Academy
        farm: 0,
        mine: 0
    }
};

// Building Cost Definitions
const BuildingCosts = {
    library: { baseWood: 10, baseStone: 5 },
    farm: { baseWood: 5, baseStone: 0 },
    mine: { baseWood: 20, baseStone: 10 }
};

// Level XP Caps (Exponential)
const getXpCap = (level) => level * 100 + Math.pow(level, 2) * 50;

// Battle State
let battleState = {
    questions: [],
    currentIndex: 0,
    lootEarned: {
        xp: 0,
        wood: 0,
        stone: 0,
        gold: 0,
        gems: 0
    }
};

// Audio
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let globalAudioSettings = {
    bgm: true,
    sfx: true
};

const playSound = (type) => {
    if (!globalAudioSettings.sfx) return;
    
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    const now = audioCtx.currentTime;
    if (type === 'correct') {
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(800, now+0.1);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now+0.3);
        osc.start(now); osc.stop(now+0.3);
    } else if (type === 'wrong') {
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(100, now+0.3);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now+0.3);
        osc.start(now); osc.stop(now+0.3);
    } else if (type === 'win' || type === 'levelup') {
        osc.type = 'square';
        [440, 554, 659, 880].forEach((freq, i) => {
            osc.frequency.setValueAtTime(freq, now + i*0.1);
        });
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.linearRampToValueAtTime(0, now+0.6);
        osc.start(now); osc.stop(now+0.6);
    }
};

let isBgmPlaying = false;
function startBGM() {
    if (isBgmPlaying) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    isBgmPlaying = true;
    
    // A simple pentatonic sequence simulating a gentle guitar arpeggio
    const notes = [196.00, 261.63, 293.66, 329.63, 392.00, 329.63, 293.66, 261.63]; // G3, C4, D4, E4, G4, E4, D4, C4
    let noteIndex = 0;
    
    function playNextNote() {
        if (!isBgmPlaying) return;
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        // Triangle wave for a softer plucked sound
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(notes[noteIndex], now);
        
        // Guitar envelope: instant attack, exponential decay
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start(now);
        osc.stop(now + 1.5);
        
        noteIndex = (noteIndex + 1) % notes.length;
        
        // Loop every 400ms
        if (isBgmPlaying && globalAudioSettings.bgm) {
            setTimeout(playNextNote, 400);
        } else {
            isBgmPlaying = false;
        }
    }
    
    playNextNote();
}

// Touching sound for UI elements
function playClick() {
    if (!globalAudioSettings.sfx) return;
    
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);
    
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start(now);
    osc.stop(now + 0.1);
}

document.addEventListener('click', (e) => {
    // Play interaction sound on buttons or cards (unless it's an option button inside battle logic)
    if ((e.target.closest('button') || e.target.closest('.user-card') || e.target.closest('.avatar-option')) && !e.target.closest('.option-btn')) {
        playClick();
    }
    // Start background music on user's first interaction
    startBGM();

    // Visual touch ripple effect
    const ripple = document.createElement('div');
    ripple.className = 'touch-ripple';
    ripple.style.left = `${e.clientX}px`;
    ripple.style.top = `${e.clientY}px`;
    document.body.appendChild(ripple);
    
    // Remove the ripple element after animation completes (0.6s)
    setTimeout(() => {
        ripple.remove();
    }, 600);
});
document.addEventListener('DOMContentLoaded', () => {
    loadLocalState();
    bindEvents();
});

function bindEvents() {
    // Top Header Events
    document.getElementById('btn-settings').addEventListener('click', () => {
        showSettings();
    });

    // Settings Screen Events
    document.getElementById('btn-back-settings').addEventListener('click', () => {
        if (gameState.id) {
            enterEmpire();
        } else {
            showScreen('screen-start');
        }
    });

    document.getElementById('btn-new-student').addEventListener('click', () => {
        gameState = {
            id: null,
            player: { name: "", avatar: "🧙‍♂️", grade: 1, level: 1, xp: 0, resources: { wood: 0, stone: 0, gold: 0, gems: 0 }, answeredQuestions: [] },
            empire: { library: 0, farm: 0, mine: 0 }
        };
        document.getElementById('input-name').value = '';
        showScreen('screen-start');
    });

    document.getElementById('toggle-bgm').addEventListener('change', (e) => {
        globalAudioSettings.bgm = e.target.checked;
        localStorage.setItem('triLinguaAudio', JSON.stringify(globalAudioSettings));
        if (globalAudioSettings.bgm) {
            startBGM();
        } else {
            isBgmPlaying = false; // Next note loop will abort
        }
    });

    document.getElementById('toggle-sfx').addEventListener('change', (e) => {
        globalAudioSettings.sfx = e.target.checked;
        localStorage.setItem('triLinguaAudio', JSON.stringify(globalAudioSettings));
    });

    document.getElementById('btn-reset-all').addEventListener('click', () => {
        if (confirm("🚨 DANGER ZONE 🚨\nAre you ABSOLUTELY SURE you want to delete ALL game data, including all student profiles? This cannot be undone.")) {
            localStorage.clear();
            location.reload(); // Refresh page entirely
        }
    });

    // Start Screen
    const avatarOptions = document.querySelectorAll('.avatar-option');
    avatarOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelector('.avatar-option.selected').classList.remove('selected');
            opt.classList.add('selected');
        });
    });

    document.getElementById('btn-start').addEventListener('click', () => {
        const name = document.getElementById('input-name').value.trim() || 'Hero';
        const grade = parseInt(document.getElementById('select-grade').value);
        const avatar = document.querySelector('.avatar-option.selected').getAttribute('data-avatar');
        
        gameState.player.name = name;
        gameState.player.grade = grade;
        gameState.player.avatar = avatar;
        
        saveLocalState();
        enterEmpire();
    });

    // Empire Screen
    document.getElementById('btn-battle').addEventListener('click', startBattle);

    document.querySelectorAll('.btn-upgrade').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.building-card');
            const type = card.getAttribute('data-type');
            attemptUpgradeBuilding(type);
        });
    });

    // Battle Screen
    document.getElementById('btn-flee').addEventListener('click', () => {
        clearInterval(battleTimerInterval);
        enterEmpire(); // Retreat loses all current loot
    });
    
    // Result Screen
    document.getElementById('btn-return-empire').addEventListener('click', () => {
        // Apply Loot
        gameState.player.xp += battleState.lootEarned.xp;
        gameState.player.resources.wood += battleState.lootEarned.wood;
        gameState.player.resources.stone += battleState.lootEarned.stone;
        gameState.player.resources.gold += battleState.lootEarned.gold;
        gameState.player.resources.gems += battleState.lootEarned.gems;
        
        checkLevelUp();
        saveLocalState();
        enterEmpire();
    });
}

// Display transition
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
}

// Enter Empire Area
function enterEmpire() {
    document.getElementById('top-header').classList.remove('hidden');
    updateHeaderUI();
    updateEmpireUI();
    showScreen('screen-empire');
}

function updateHeaderUI() {
    document.getElementById('player-avatar').innerText = gameState.player.avatar;
    document.getElementById('player-name').innerText = gameState.player.name;
    document.getElementById('player-level').innerText = "Lvl " + gameState.player.level;
    
    document.getElementById('res-xp').innerText = gameState.player.xp;
    document.getElementById('res-xp-max').innerText = getXpCap(gameState.player.level);
    
    document.getElementById('res-wood').innerText = gameState.player.resources.wood;
    document.getElementById('res-stone').innerText = gameState.player.resources.stone;
    document.getElementById('res-gold').innerText = gameState.player.resources.gold;
    document.getElementById('res-gems').innerText = gameState.player.resources.gems;
}

function updateEmpireUI() {
    ['library', 'farm', 'mine'].forEach(type => {
        const level = gameState.empire[type];
        const card = document.getElementById(`bldg-${type}`);
        card.querySelector('.val').innerText = `${level} / 10`;
        
        // Calculate Cost
        const nextLevel = level + 1;
        
        let costText = "";
        let woodCost = 0;
        let stoneCost = 0;
        let canAfford = false;

        if (level >= 10) {
            costText = "Max Level Reached!";
            const btn = card.querySelector('.btn-upgrade');
            btn.innerText = "Maxed Out";
            btn.disabled = true;
            btn.style.background = "var(--success)";
        } else {
            woodCost = BuildingCosts[type].baseWood * nextLevel;
            stoneCost = BuildingCosts[type].baseStone * nextLevel;
            if (woodCost > 0) costText += `${woodCost}🪵 `;
            if (stoneCost > 0) costText += `${stoneCost}🪨`;
            
            canAfford = gameState.player.resources.wood >= woodCost && gameState.player.resources.stone >= stoneCost;
            const btn = card.querySelector('.btn-upgrade');
            btn.innerText = level === 0 ? "Build" : "Upgrade";
            btn.disabled = !canAfford;
            btn.style.background = ""; // reset
        }

        card.querySelector('.cost').innerText = level >= 10 ? costText : "Cost: " + costText;
        
        // Visual update on map
        const slot = document.getElementById(`slot-${type}`);
        const mapImg = slot.querySelector('.building-visual');
        if (level > 0) {
            mapImg.classList.remove('hidden');
            // Change size/appearance based on level
            mapImg.style.transform = `rotateZ(45deg) rotateX(-60deg) scale(${1 + (level*0.1)})`;
        }
    });
}

function attemptUpgradeBuilding(type) {
    const level = gameState.empire[type];
    if (level >= 10) return; // Enforce max level

    const nextLevel = level + 1;
    const woodCost = BuildingCosts[type].baseWood * nextLevel;
    const stoneCost = BuildingCosts[type].baseStone * nextLevel;

    if (gameState.player.resources.wood >= woodCost && gameState.player.resources.stone >= stoneCost) {
        gameState.player.resources.wood -= woodCost;
        gameState.player.resources.stone -= stoneCost;
        gameState.empire[type] = nextLevel;
        
        playSound('levelup');
        confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
        
        saveLocalState();
        updateHeaderUI();
        updateEmpireUI();
    }
}

// Battle Timer
let battleTimerInterval = null;
let battleTimeRemaining = 300; // 5 minutes (300 seconds)

function startBattleTimer() {
    clearInterval(battleTimerInterval);
    battleTimeRemaining = 300;
    updateTimerDisplay();
    
    battleTimerInterval = setInterval(() => {
        battleTimeRemaining--;
        updateTimerDisplay();
        
        if (battleTimeRemaining <= 0) {
            clearInterval(battleTimerInterval);
            alert("Time's up! Retreating to Empire...");
            enterEmpire();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const min = Math.floor(battleTimeRemaining / 60);
    const sec = battleTimeRemaining % 60;
    const timerEl = document.getElementById('battle-timer');
    timerEl.innerText = `⏱️ ${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
    
    if (battleTimeRemaining <= 30) {
        timerEl.classList.add('danger');
    } else {
        timerEl.classList.remove('danger');
    }
}

// Battle System
function startBattle() {
    // Generate 10 questions for player's grade, passing in the answered history
    battleState.questions = QuestionEngine.generateBattleSet(gameState.player.grade, 10, gameState.player.answeredQuestions);
    battleState.currentIndex = 0;
    battleState.lootEarned = { xp: 0, wood: 0, stone: 0, gold: 0, gems: 0 };
    battleState.review = []; // Store question review data
    
    document.getElementById('battle-grade-title').innerText = `Grade ${gameState.player.grade} Knowledge Challenge!`;
    document.getElementById('total-q-num').innerText = battleState.questions.length;
    
    // If no questions are returned, they finished the grade content
    if (battleState.questions.length === 0) {
        alert("Wow! You've successfully cleared all available challenges for Grade " + gameState.player.grade + "! You are incredibly smart. Keep building your empire!");
        enterEmpire();
        return;
    }
    
    startBattleTimer();
    renderQuestion();
    showScreen('screen-battle');
}

function renderQuestion() {
    const qData = battleState.questions[battleState.currentIndex];
    
    document.getElementById('current-q-num').innerText = battleState.currentIndex + 1;
    document.getElementById('battle-progress-bar').style.width = `${(battleState.currentIndex / battleState.questions.length) * 100}%`;
    
    document.getElementById('question-text').innerText = qData.question;
    const mediaContainer = document.getElementById('question-media');
    if (qData.media) {
        mediaContainer.innerHTML = `<span>${qData.media}</span>`;
    } else {
        mediaContainer.innerHTML = '';
    }

    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';
    
    qData.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        btn.onclick = () => handleAnswer(opt, btn, qData);
        optionsContainer.appendChild(btn);
    });
}

function handleAnswer(selectedAnswer, buttonElement, qData) {
    const allOptions = document.querySelectorAll('.option-btn');
    allOptions.forEach(btn => btn.disabled = true);

    const isCorrect = selectedAnswer === qData.correctAnswer;
    
    // Store review data
    battleState.review.push({
        question: qData.question,
        userAnswer: selectedAnswer,
        correctAnswer: qData.correctAnswer,
        isCorrect: isCorrect
    });
    
    if (isCorrect) {
        buttonElement.classList.add('correct');
        playSound('correct');
        
        // Track unique question so it's not repeated
        if (!gameState.player.answeredQuestions) gameState.player.answeredQuestions = [];
        if (!gameState.player.answeredQuestions.includes(qData.originalId)) {
            gameState.player.answeredQuestions.push(qData.originalId);
        }
        
        // Add loot based on question difficulty
        if (qData.loot.xp) battleState.lootEarned.xp += qData.loot.xp;
        if (qData.loot.wood) battleState.lootEarned.wood += qData.loot.wood;
        if (qData.loot.stone) battleState.lootEarned.stone += qData.loot.stone;
        if (qData.loot.gold) battleState.lootEarned.gold += qData.loot.gold;
        if (qData.loot.gems) battleState.lootEarned.gems += qData.loot.gems;
        
    } else {
        buttonElement.classList.add('wrong');
        allOptions.forEach(btn => {
            if(btn.innerText === qData.correctAnswer) btn.classList.add('correct');
        });
        playSound('wrong');
    }

    // Automatically transition to the next question after a short delay
    setTimeout(() => {
        battleState.currentIndex++;
        if (battleState.currentIndex < battleState.questions.length) {
            renderQuestion();
        } else {
            finishBattle();
        }
    }, 1200); // 1.2 second delay to let them see the right/wrong answer
}

function finishBattle() {
    clearInterval(battleTimerInterval);
    showScreen('screen-result');
    playSound('win');
    
    // Render Review List
    const reviewBox = document.getElementById('review-list');
    reviewBox.innerHTML = '';
    
    if (battleState.review.length > 0) {
        battleState.review.forEach((item, index) => {
            const row = document.createElement('div');
            row.className = `review-item ${item.isCorrect ? 'review-correct' : 'review-wrong'}`;
            
            let answersHtml = '';
            if (item.isCorrect) {
                 answersHtml = `<span class="review-a review-ans-correct">Your Answer: ${item.userAnswer} ✔️</span>`;
            } else {
                 answersHtml = `<span class="review-a review-ans-wrong">Your Answer: ${item.userAnswer}</span> 
                                <span class="review-a review-ans-correct">Correct: ${item.correctAnswer}</span>`;
            }
            
            row.innerHTML = `
                <div class="review-q">${index + 1}. ${item.question}</div>
                <div>${answersHtml}</div>
            `;
            reviewBox.appendChild(row);
        });
    }

    // Render Total Loot
    const grid = document.getElementById('total-loot-grid');
    grid.innerHTML = `
        <div class="loot-stat"><span>XP:</span> <span>+${battleState.lootEarned.xp} ⭐</span></div>
        <div class="loot-stat"><span>Wood:</span> <span>+${battleState.lootEarned.wood} 🪵</span></div>
        <div class="loot-stat"><span>Stone:</span> <span>+${battleState.lootEarned.stone} 🪨</span></div>
        <div class="loot-stat"><span>Gold:</span> <span>+${battleState.lootEarned.gold} 🪙</span></div>
        <div class="loot-stat"><span>Gems:</span> <span>+${battleState.lootEarned.gems} 💎</span></div>
    `;

    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
}

// Leveling System
function checkLevelUp() {
    let cap = getXpCap(gameState.player.level);
    let leveledUp = false;
    
    while(gameState.player.xp >= cap) {
        gameState.player.xp -= cap;
        gameState.player.level++;
        cap = getXpCap(gameState.player.level);
        leveledUp = true;
    }

    const msg = document.getElementById('levelup-msg');
    if (leveledUp) {
        msg.classList.remove('hidden');
        playSound('levelup');
        confetti({ particleCount: 150, spread: 100, origin: { y: 0.5 }, colors: ['#fcd34d', '#8b5cf6'] });
    } else {
        msg.classList.add('hidden');
    }
}

// Storage Helpers
function saveLocalState() {
    if (!gameState.id) {
        gameState.id = Date.now().toString();
    }
    const idx = allProfiles.findIndex(p => p.id === gameState.id);
    if (idx >= 0) allProfiles[idx] = JSON.parse(JSON.stringify(gameState));
    else allProfiles.push(JSON.parse(JSON.stringify(gameState)));
    
    currentProfileId = gameState.id;
    localStorage.setItem('triLinguaProfiles', JSON.stringify(allProfiles));
    localStorage.setItem('triLinguaLastActiveProfile', currentProfileId);
}

function loadLocalState() {
    const savedProfiles = localStorage.getItem('triLinguaProfiles');
    const lastActive = localStorage.getItem('triLinguaLastActiveProfile');
    const audioSet = localStorage.getItem('triLinguaAudio');

    if (audioSet) {
        try {
            globalAudioSettings = JSON.parse(audioSet);
            document.getElementById('toggle-bgm').checked = globalAudioSettings.bgm;
            document.getElementById('toggle-sfx').checked = globalAudioSettings.sfx;
            if (!globalAudioSettings.bgm) isBgmPlaying = false;
        } catch(e) {}
    }
    
    // Migration: If old triLinguaEmpireState format exists, convert it
    const legacySaved = localStorage.getItem('triLinguaEmpireState');
    if (legacySaved && !savedProfiles) {
        try {
            const parsed = JSON.parse(legacySaved);
            parsed.id = Date.now().toString();
            allProfiles = [parsed];
            localStorage.setItem('triLinguaProfiles', JSON.stringify(allProfiles));
            localStorage.setItem('triLinguaLastActiveProfile', parsed.id);
            localStorage.removeItem('triLinguaEmpireState'); // cleanup
            loadProfileToGameState(parsed);
            enterEmpire();
            return;
        } catch (e) {}
    }
    
    if (savedProfiles) {
        try {
            allProfiles = JSON.parse(savedProfiles);
            if (allProfiles.length > 0) {
                if (lastActive) {
                    const profile = allProfiles.find(p => p.id === lastActive);
                    if (profile) {
                        loadProfileToGameState(profile);
                        enterEmpire();
                        return;
                    }
                }
                showSettings();
                return;
            }
        } catch (e) {
            console.error(e);
        }
    }
}

function loadProfileToGameState(profile) {
    gameState.id = profile.id;
    gameState.player = { ...gameState.player, ...profile.player };
    gameState.player.resources = { ...gameState.player.resources, ...profile.player.resources };
    if (!gameState.player.answeredQuestions) gameState.player.answeredQuestions = [];
    gameState.empire = { ...gameState.empire, ...profile.empire };
    currentProfileId = profile.id;
}

function showSettings() {
    renderUserList();
    showScreen('screen-settings');
}

function renderUserList() {
    const list = document.getElementById('user-list');
    list.innerHTML = '';
    
    if (allProfiles.length === 0) {
        list.innerHTML = '<p>No students found. Create a new one!</p>';
        return;
    }

    allProfiles.forEach(p => {
        const card = document.createElement('div');
        card.className = 'user-card' + (p.id === currentProfileId ? ' active-user' : '');
        card.innerHTML = `
            <div class="avatar">${p.player.avatar}</div>
            <h3>${p.player.name}</h3>
            <p>Grade ${p.player.grade} &bull; Lvl ${p.player.level}</p>
            <button class="btn-delete-profile" data-id="${p.id}">🗑️ Delete</button>
        `;
        card.onclick = (e) => {
            // Check if delete button was clicked
            if (e.target.closest('.btn-delete-profile')) {
                e.stopPropagation();
                if (confirm('Are you sure you want to delete this specific student profile? All progress will be lost.')) {
                    deleteProfile(p.id);
                }
                return;
            }
            loadProfileToGameState(p);
            saveLocalState();
            enterEmpire();
        };
        list.appendChild(card);
    });
}

function deleteProfile(id) {
    allProfiles = allProfiles.filter(p => p.id !== id);
    localStorage.setItem('triLinguaProfiles', JSON.stringify(allProfiles));
    
    // If we deleted the currently active profile
    if (currentProfileId === id || allProfiles.length === 0) {
        currentProfileId = null;
        gameState.id = null;
        localStorage.removeItem('triLinguaLastActiveProfile');
    }
    
    renderUserList();
}

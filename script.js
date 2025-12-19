// Expanded English word list
const wordList = ("the quick brown fox jumps over the lazy dog coding typing speed practice improve yourself focus power blade zoro one piece courage skill development strength honor journey swift sharp calm sea wave nothing is impossible everything is possible brave battle legendary legends home peace sunrise sunset ember arc drift pulse signal rhythm spirit core nova origin phase spark trail motion prime cycle shift aura echo flare boost logic code win type green energy future pirate digital galaxy matrix silent impact nightfall ember drift pulse spirit core nova origin spark trail motion prime cycle shift aura echo flare boost logic technology computer internet website application programming algorithm data structure variable function object class method property attribute element document window browser console error debug information knowledge wisdom intelligence smart clever brilliant genius expert professional master guru teacher student learn study research analysis synthesis evaluation comprehension understanding perception cognition memory recall recognition intuition instinct feeling emotion passion enthusiasm motivation inspiration aspiration ambition goal objective target destination purpose meaning significance value worth importance relevance connection relationship network system framework architecture design pattern template model prototype example instance sample demonstration illustration explanation description definition interpretation translation conversion transformation evolution revolution innovation creation invention discovery exploration adventure expedition mission quest challenge obstacle difficulty problem solution answer resolution clarification verification validation confirmation proof evidence argument debate discussion conversation communication interaction engagement participation involvement commitment dedication devotion loyalty faithfulness honesty integrity character personality identity self ego soul heart mind brain body physical mental emotional spiritual psychological philosophical theoretical practical empirical scientific mathematical logical rational reasonable sensible practical useful beneficial advantageous helpful supportive encouraging positive optimistic hopeful confident certain sure definite absolute complete total entire whole comprehensive thorough detailed specific particular special unique extraordinary remarkable amazing wonderful fantastic incredible unbelievable astonishing astounding surprising shocking stunning breathtaking magnificent glorious splendid excellent perfect ideal ultimate supreme maximum minimum average median mode range variance deviation distribution probability statistics mathematics calculus geometry algebra trigonometry arithmetic addition subtraction multiplication division equation formula theorem hypothesis theory principle concept idea notion thought thinking reasoning judgment decision choice selection option alternative preference favor advantage benefit profit gain success achievement accomplishment victory triumph win competition contest match game play fun entertainment enjoyment pleasure delight happiness joy satisfaction fulfillment completion perfection excellence superiority dominance leadership management administration organization coordination collaboration cooperation teamwork partnership alliance union federation association society community group team crew squad battalion company corporation business enterprise industry commerce trade market economy finance money currency cash credit debit investment savings profit loss revenue income expense cost price value worth").split(/\s+/);

// Global state variables
let mode = "words";
let fullWords = [];
let displayWords = [];
let pageStart = 0;
const pageSize = 20;
let wordCount = 25;
let timerSet = 15;
let timeLeft = 0;
let timerInterval = null;
let started = false;
let totalTestStartTime = null;
let isTestFinished = false;
let currentTheme = 'dark';

// Track typing stats from the BEGINNING of the test
let correctCharsTotal = 0;
let incorrectCharsTotal = 0;
let currentPageCorrect = 0;
let currentPageIncorrect = 0;

// Animation variables
let animationTimeout = null;
let lastAnimatedCharIndex = -1;

// Typing position tracking
let currentCharIndex = 0;
let typedCharacters = [];

// DOM Elements
const quoteDiv = document.getElementById("quote");
const messageDiv = document.getElementById("message");
const wordButtons = document.getElementById('wordButtons');
const timeButtons = document.getElementById('timeButtons');
const container = document.getElementById('container');
const hiddenInput = document.getElementById('hiddenInput');
const themeSelect = document.getElementById('themeSelect');
const resultsOverlay = document.getElementById('resultsOverlay');
const startIndicator = document.getElementById('startIndicator');

// Header Timer Elements
const timerCircle = document.querySelector('.header-timer-circle');
const headerTimerValue = document.getElementById('headerTimerValue');

// Theme Functions
function changeTheme(theme) {
    // Remove all theme classes from body
    document.body.classList.remove(
        'dark-theme',
        'light-theme', 
        'cyberpunk-theme',
        'monochrome-theme',
        'ocean-theme',
        'forest-theme',
        'sunset-theme'
    );
    
    // Remove all theme classes from results overlay
    resultsOverlay.classList.remove(
        'dark-theme',
        'light-theme', 
        'cyberpunk-theme',
        'monochrome-theme',
        'ocean-theme',
        'forest-theme',
        'sunset-theme'
    );
    
    // Add selected theme class to both
    document.body.classList.add(theme + '-theme');
    resultsOverlay.classList.add(theme + '-theme');
    currentTheme = theme;
    
    // Save to localStorage
    localStorage.setItem('typeMasterTheme', theme);
    
    // Update select value
    themeSelect.value = theme;
    
    // Trigger subtle animation
    triggerContainerAnimation('#9a6cff');
}

function loadSavedTheme() {
    const savedTheme = localStorage.getItem('typeMasterTheme');
    if (savedTheme) {
        changeTheme(savedTheme);
    } else {
        // Set default dark theme
        changeTheme('dark');
    }
}

// Theme keyboard shortcut
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + T to cycle through themes
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 't' && !e.shiftKey) {
        e.preventDefault();
        const themes = ['dark', 'light', 'cyberpunk', 'monochrome', 'ocean', 'forest', 'sunset'];
        const currentIndex = themes.indexOf(currentTheme);
        const nextIndex = (currentIndex + 1) % themes.length;
        changeTheme(themes[nextIndex]);
    }
    
    // Ctrl/Cmd + Shift + T to cycle backwards
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 't' && e.shiftKey) {
        e.preventDefault();
        const themes = ['dark', 'light', 'cyberpunk', 'monochrome', 'ocean', 'forest', 'sunset'];
        const currentIndex = themes.indexOf(currentTheme);
        const prevIndex = (currentIndex - 1 + themes.length) % themes.length;
        changeTheme(themes[prevIndex]);
    }
});

// Mode Functions
function setMode(selected) {
    mode = selected;
    
    // Hide both panels first with slide-up animation
    if (wordButtons.classList.contains('show')) {
        wordButtons.classList.remove('show');
        wordButtons.classList.add('hide');
        setTimeout(() => {
            wordButtons.style.display = 'none';
            wordButtons.classList.remove('hide');
        }, 300);
    }
    
    if (timeButtons.classList.contains('show')) {
        timeButtons.classList.remove('show');
        timeButtons.classList.add('hide');
        setTimeout(() => {
            timeButtons.style.display = 'none';
            timeButtons.classList.remove('hide');
        }, 300);
    }
    
    // Show selected panel with slide-down animation
    setTimeout(() => {
        if (mode === 'words') {
            wordButtons.style.display = 'flex';
            setTimeout(() => {
                wordButtons.classList.add('show');
            }, 10);
        } else if (mode === 'time') {
            timeButtons.style.display = 'flex';
            setTimeout(() => {
                timeButtons.classList.add('show');
            }, 10);
        }
    }, 300);
    
    reset();
}

function setTimerOption(sec) {
    timerSet = sec;
    // Hide time buttons with slide-up animation
    timeButtons.classList.remove('show');
    timeButtons.classList.add('hide');
    setTimeout(() => {
        timeButtons.style.display = 'none';
        timeButtons.classList.remove('hide');
    }, 300);
    reset();
}

function setWordCount(count) {
    wordCount = count;
    // Hide word buttons with slide-up animation
    wordButtons.classList.remove('show');
    wordButtons.classList.add('hide');
    setTimeout(() => {
        wordButtons.style.display = 'none';
        wordButtons.classList.remove('hide');
    }, 300);
    reset();
}

// Timer Functions
function updateTimer() {
    if (!totalTestStartTime || isTestFinished) return;
    
    if (mode === 'time') {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        headerTimerValue.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        if (timeLeft <= 10) {
            timerCircle.classList.add('warning');
        } else {
            timerCircle.classList.remove('warning');
        }
    } else {
        const elapsedSeconds = Math.floor((new Date() - totalTestStartTime) / 1000);
        const minutes = Math.floor(elapsedSeconds / 60);
        const seconds = elapsedSeconds % 60;
        headerTimerValue.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        timerCircle.classList.remove('warning');
    }
}

function hideTimer() {
    headerTimerValue.textContent = '00:00';
    timerCircle.classList.remove('warning');
}

// Reset and initialization
function reset() {
    closeResults();
    
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    if (animationTimeout) {
        clearTimeout(animationTimeout);
        animationTimeout = null;
    }
    
    started = false;
    totalTestStartTime = null;
    timeLeft = timerSet;
    isTestFinished = false;
    
    correctCharsTotal = 0;
    incorrectCharsTotal = 0;
    currentPageCorrect = 0;
    currentPageIncorrect = 0;
    lastAnimatedCharIndex = -1;
    currentCharIndex = 0;
    typedCharacters = [];
    
    pageStart = 0;
    
    messageDiv.style.display = 'block';
    hiddenInput.value = '';
    hiddenInput.disabled = false;
    
    // Show start indicator
    startIndicator.style.display = 'flex';
    
    hideTimer();
    
    quoteDiv.classList.remove('green-flash');
    container.classList.remove('green-flash');
    
    generateWords();
    updateDisplaySlice();
    
    // Focus the input immediately after reset
    setTimeout(() => {
        hiddenInput.focus();
    }, 10);
}

function generateWords() {
    fullWords = [];
    const targetWordCount = mode === 'time' ? 200 : wordCount; // More words for time mode
    
    for (let i = 0; i < targetWordCount; i++) {
        const randomIndex = Math.floor(Math.random() * wordList.length);
        fullWords.push(wordList[randomIndex]);
    }
}

function updateDisplaySlice() {
    const remaining = fullWords.length - pageStart;
    const take = Math.min(remaining, pageSize);
    displayWords = fullWords.slice(pageStart, pageStart + take);
    
    quoteDiv.innerHTML = '';
    
    if (displayWords.length === 0 && mode === 'time') {
        generateMoreWordsForTimeMode();
        updateDisplaySlice();
        return;
    }
    
    let fullText = '';
    displayWords.forEach((word, wordIndex) => {
        fullText += word;
        // Always add a space after each word, even the last one in the page
        // (except for the very last word of the entire test in word mode)
        if (pageStart + wordIndex < fullWords.length - 1) {
            fullText += ' ';
        }
    });
    
    // If this is not the last page, ensure it ends with a space
    // (so the user types a space before moving to next page)
    if (pageStart + displayWords.length < fullWords.length) {
        // If the last character is not already a space, add one
        if (fullText.charAt(fullText.length - 1) !== ' ') {
            fullText += ' ';
        }
    }
    
    for (let i = 0; i < fullText.length; i++) {
        const charSpan = document.createElement('span');
        charSpan.textContent = fullText[i];
        charSpan.id = `char-${i}`;
        
        // Add cursor to first character
        if (i === 0) {
            charSpan.classList.add('current');
        }
        
        quoteDiv.appendChild(charSpan);
    }
    
    // Reset typing position for new slice
    currentCharIndex = 0;
    typedCharacters = new Array(fullText.length).fill('');
}

function generateMoreWordsForTimeMode() {
    const additionalWords = 50;
    for (let i = 0; i < additionalWords; i++) {
        const randomIndex = Math.floor(Math.random() * wordList.length);
        fullWords.push(wordList[randomIndex]);
    }
}

// Timer and test control
function startTimerOnFirstKey() {
    if (started) return;
    
    started = true;
    totalTestStartTime = new Date();
    messageDiv.style.display = 'none';
    
    // Hide start indicator
    startIndicator.style.display = 'none';
    
    triggerContainerAnimation('#47caff');
    triggerTimerAnimation();
    
    if (mode === 'time') {
        timeLeft = timerSet;
        updateTimer();
        
        timerInterval = setInterval(() => {
            timeLeft--;
            
            if (timeLeft < 0) {
                timeLeft = 0;
            }
            
            updateTimer();
            
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                timerInterval = null;
                finishTest();
            }
        }, 1000);
    } else if (mode === 'words') {
        updateTimer();
        
        timerInterval = setInterval(() => {
            if (totalTestStartTime) {
                updateTimer();
            }
        }, 1000);
    }
}

// Animation functions
function triggerCharAnimation(charIndex, isCorrect) {
    const charSpan = document.getElementById(`char-${charIndex}`);
    if (!charSpan) return;
    
    charSpan.classList.remove('char-flash-correct', 'char-flash-wrong');
    void charSpan.offsetWidth;
    
    if (isCorrect) {
        charSpan.classList.add('char-flash-correct');
    } else {
        charSpan.classList.add('char-flash-wrong');
    }
    
    setTimeout(() => {
        charSpan.classList.remove('char-flash-correct', 'char-flash-wrong');
    }, 300);
}

function triggerContainerAnimation(color = '#00ff99') {
    container.classList.add('green-flash');
    container.style.setProperty('--flash-color', color);
    
    if (animationTimeout) {
        clearTimeout(animationTimeout);
    }
    
    animationTimeout = setTimeout(() => {
        container.classList.remove('green-flash');
    }, 300);
}

function triggerTimerAnimation() {
    timerCircle.style.animation = 'celebrate 0.5s ease';
    setTimeout(() => {
        timerCircle.style.animation = '';
    }, 500);
}

// Typing functions
function handleTyping(key) {
    if (isTestFinished || !totalTestStartTime) return;
    
    const charSpans = quoteDiv.querySelectorAll('span');
    const totalChars = charSpans.length;
    
    if (currentCharIndex >= totalChars) {
        return;
    }
    
    // Handle backspace
    if (key === 'Backspace') {
        if (currentCharIndex > 0) {
            currentCharIndex--;
            typedCharacters[currentCharIndex] = '';
            
            // Update highlighting
            const charSpan = document.getElementById(`char-${currentCharIndex}`);
            if (charSpan) {
                charSpan.classList.remove('correct', 'wrong', 'typed');
                if (currentCharIndex > 0) {
                    document.getElementById(`char-${currentCharIndex - 1}`).classList.remove('current');
                }
                charSpan.classList.add('current');
            }
            
            // Update stats for deleted character
            if (lastAnimatedCharIndex === currentCharIndex) {
                lastAnimatedCharIndex--;
            }
        }
        return;
    }
    
    // Handle space and normal characters
    if (key.length === 1 || key === ' ') {
        const expectedChar = charSpans[currentCharIndex].textContent;
        typedCharacters[currentCharIndex] = key;
        
        // Update character highlighting
        const charSpan = document.getElementById(`char-${currentCharIndex}`);
        charSpan.classList.remove('current', 'correct', 'wrong');
        
        if (key === expectedChar) {
            charSpan.classList.add('correct');
            currentPageCorrect++;
            triggerCharAnimation(currentCharIndex, true);
        } else {
            charSpan.classList.add('wrong');
            currentPageIncorrect++;
            triggerCharAnimation(currentCharIndex, false);
            triggerContainerAnimation('#ff5e5e');
        }
        
        charSpan.classList.add('typed');
        lastAnimatedCharIndex = currentCharIndex;
        
        // Move cursor to next character
        charSpan.classList.remove('current');
        currentCharIndex++;
        
        // If not at the end, highlight next character
        if (currentCharIndex < totalChars) {
            const nextCharSpan = document.getElementById(`char-${currentCharIndex}`);
            if (nextCharSpan) {
                nextCharSpan.classList.add('current');
            }
        }
        
        // Check if we completed the current slice
        if (currentCharIndex >= totalChars) {
            // Add current page stats to TOTAL cumulative stats
            correctCharsTotal += currentPageCorrect;
            incorrectCharsTotal += currentPageIncorrect;
            
            // Reset current page stats for next page
            currentPageCorrect = 0;
            currentPageIncorrect = 0;
            
            // Move to next page
            pageStart += displayWords.length;
            
            // Check if we need more words
            if (pageStart >= fullWords.length && mode === 'time') {
                generateMoreWordsForTimeMode();
            }
            
            // If there are more words available, load next page
            if (pageStart < fullWords.length) {
                // Move to next slice
                typedCharacters = [];
                lastAnimatedCharIndex = -1;
                updateDisplaySlice();
                
                // Trigger animation for page transition
                triggerContainerAnimation('#9a6cff');
                triggerTimerAnimation();
            } else if (mode === 'words') {
                // Word mode: all words completed
                finishTest();
            }
        } else {
            // Trigger subtle animation for correct typing
            if (key === expectedChar && currentCharIndex % 3 === 0) {
                triggerContainerAnimation('#00ff99');
            }
        }
    }
}

// Results display functions
function showResults(wpm, accuracy, rawWpm, consistency, correct, incorrect, extra, missed, total) {
    document.getElementById('resultsWpm').textContent = wpm;
    document.getElementById('resultsAccuracy').textContent = accuracy + '%';
    document.getElementById('resultsRaw').textContent = rawWpm;
    document.getElementById('resultsConsistency').textContent = consistency + '%';
    
    document.getElementById('charCorrect').textContent = correct;
    document.getElementById('charIncorrect').textContent = incorrect;
    document.getElementById('charExtra').textContent = extra;
    document.getElementById('charMissed').textContent = missed;
    document.getElementById('charTotal').textContent = total;
    
    // Update test type
    const testType = mode === 'time' 
        ? `Time: ${timerSet}s | English` 
        : `Words: ${wordCount} | English`;
    document.getElementById('resultsTestType').textContent = testType;
    
    // Update session time
    const now = new Date();
    const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    document.getElementById('sessionTime').textContent = `Session: ${timeString}`;
    
    // Highlight active time button
    document.querySelectorAll('.time-btn').forEach(btn => {
        btn.classList.remove('active');
        if (mode === 'time' && btn.textContent === timerSet + 's') {
            btn.classList.add('active');
        } else if (mode === 'words' && btn.textContent === 'Words') {
            btn.classList.add('active');
        }
    });
    
    // Make sure results overlay has current theme
    resultsOverlay.classList.remove(
        'dark-theme',
        'light-theme', 
        'cyberpunk-theme',
        'monochrome-theme',
        'ocean-theme',
        'forest-theme',
        'sunset-theme'
    );
    resultsOverlay.classList.add(currentTheme + '-theme');
    
    // Show results overlay
    resultsOverlay.style.display = 'flex';
    
    // Add animation to result cards
    const cards = document.querySelectorAll('.result-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

function closeResults() {
    resultsOverlay.style.display = 'none';
    // Refocus input after closing results
    setTimeout(() => {
        hiddenInput.focus();
    }, 10);
}

function restartTest() {
    closeResults();
    reset();
}

function setTimerOptionFromResults(seconds) {
    mode = 'time';
    timerSet = seconds;
    // Hide both option panels
    wordButtons.style.display = 'none';
    timeButtons.style.display = 'none';
    closeResults();
    reset();
}

function setModeFromResults(selectedMode) {
    if (selectedMode === 'words') {
        mode = 'words';
        reset();
        closeResults();
    }
}

function finishTest() {
    if (isTestFinished) return;
    isTestFinished = true;
    
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    hiddenInput.disabled = true;
    
    const totalCorrect = correctCharsTotal + currentPageCorrect;
    const totalIncorrect = incorrectCharsTotal + currentPageIncorrect;
    const totalChars = totalCorrect + totalIncorrect;
    
    let finalMinutes;
    
    if (mode === 'time') {
        finalMinutes = timerSet / 60;
    } else {
        const finalTime = ((new Date() - totalTestStartTime) / 1000) || 1;
        finalMinutes = finalTime / 60;
    }
    
    const wordsTyped = totalCorrect / 5;
    const wpm = finalMinutes > 0 ? Math.round(wordsTyped / finalMinutes) : 0;
    
    const accuracy = totalChars > 0 ? Math.min(100, Math.round((totalCorrect / totalChars) * 100)) : 0;
    
    const rawWpm = Math.round((totalChars / 5) / finalMinutes);
    
    const consistency = Math.max(70, Math.min(100, accuracy - 10));
    
    const extraChars = Math.round(totalIncorrect * 0.3);
    const missedChars = Math.round(totalIncorrect * 0.7);
    
    showResults(
        wpm, 
        accuracy, 
        rawWpm, 
        consistency, 
        totalCorrect, 
        totalIncorrect, 
        extraChars, 
        missedChars, 
        totalChars
    );
    
    triggerTimerAnimation();
    
    const celebrationColors = ['#47caff', '#9a6cff', '#00ff99', '#ff5e5e', '#ffcc00'];
    let colorIndex = 0;
    
    const celebrationInterval = setInterval(() => {
        triggerContainerAnimation(celebrationColors[colorIndex]);
        colorIndex = (colorIndex + 1) % celebrationColors.length;
    }, 200);
    
    setTimeout(() => {
        clearInterval(celebrationInterval);
    }, 1000);
}

// Event Listeners
hiddenInput.addEventListener('keydown', (e) => {
    // Don't start if test is finished
    if (isTestFinished) return;
    
    // Start timer on first real keypress
    if ((e.key.length === 1 || e.key === 'Backspace' || e.key === ' ' || e.key === 'Enter') && !started) {
        startTimerOnFirstKey();
    }
    
    // Prevent default for space and backspace to avoid page scrolling
    if (e.key === ' ' || e.key === 'Backspace') {
        e.preventDefault();
    }
    
    // Handle the key
    handleTyping(e.key);
});

// Keep input focused when clicking anywhere on the page
document.addEventListener('click', (e) => {
    // Don't refocus if clicking on a button or select
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'SELECT' || 
        e.target.closest('button') || e.target.closest('select')) {
        return;
    }
    
    // Don't refocus if results are open
    if (resultsOverlay.style.display === 'flex') {
        return;
    }
    
    // Focus the hidden input
    hiddenInput.focus();
});

// Also refocus when pressing any key
document.addEventListener('keydown', (e) => {
    // Don't refocus if results are open
    if (resultsOverlay.style.display === 'flex') {
        return;
    }
    
    // Don't refocus if it's a control key combination
    if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
    }
    
    // Focus the hidden input if it's not already focused and it's a typing key
    if (document.activeElement !== hiddenInput && 
        (e.key.length === 1 || e.key === ' ' || e.key === 'Backspace' || e.key === 'Enter')) {
        hiddenInput.focus();
    }
});

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    reset();
    loadSavedTheme();
    // Focus hidden input on load
    hiddenInput.focus();
});

// Make functions available globally
window.setMode = setMode;
window.setTimerOption = setTimerOption;
window.setWordCount = setWordCount;
window.reset = reset;
window.restartTest = restartTest;
window.closeResults = closeResults;
window.setTimerOptionFromResults = setTimerOptionFromResults;
window.setModeFromResults = setModeFromResults;
window.changeTheme = changeTheme;
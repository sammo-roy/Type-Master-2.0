// Word list (expanded vocabulary)
const wordList = ("the quick brown fox jumps over the lazy dog coding typing speed practice improve yourself focus power blade zoro one piece courage skill development strength honor journey swift sharp calm sea wave nothing is impossible everything is possible brave battle legendary legends home peace sunrise sunset ember arc drift pulse signal rhythm spirit core nova origin phase spark trail motion prime cycle shift aura echo flare boost logic code win type green energy future pirate digital galaxy matrix silent impact nightfall ember drift pulse spirit core nova origin spark trail motion prime cycle shift aura echo flare boost logic").split(/\s+/);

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

// Track typing stats from the BEGINNING of the test
let correctCharsTotal = 0;
let incorrectCharsTotal = 0;
let currentPageCorrect = 0;
let currentPageIncorrect = 0;

// Animation variables
let animationTimeout = null;
let lastAnimatedCharIndex = -1;

// DOM Elements
const quoteDiv = document.getElementById("quote");
const inputBox = document.getElementById("inputBox");
const wpmSpan = document.getElementById("wpm");
const accSpan = document.getElementById("accuracy");
const timerSpan = document.getElementById("timer");
const messageDiv = document.getElementById("message");
const wordButtons = document.getElementById('wordButtons');
const timeButtons = document.getElementById('timeButtons');
const focusBtn = document.getElementById('focusButton');
const container = document.getElementById('container');

// Mode Functions
function toggleFocus() {
    document.body.classList.toggle('focus-mode');
    container.classList.toggle('focus-mode');
    focusBtn.textContent = container.classList.contains('focus-mode') ? 'Exit Focus' : 'Focus Mode';
}

function setMode(selected) {
    mode = selected;
    wordButtons.style.display = mode === 'words' ? 'block' : 'none';
    timeButtons.style.display = mode === 'time' ? 'block' : 'none';
    reset();
}

function setTimerOption(sec) {
    timerSet = sec;
    reset();
}

function setWordCount(count) {
    wordCount = count;
    reset();
}

// Reset and initialization
function reset() {
    // Clear existing timers and animations
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    if (animationTimeout) {
        clearTimeout(animationTimeout);
        animationTimeout = null;
    }
    
    // Reset state
    started = false;
    totalTestStartTime = null;
    timeLeft = timerSet;
    isTestFinished = false;
    
    // Reset ALL tracking variables - start fresh
    correctCharsTotal = 0;
    incorrectCharsTotal = 0;
    currentPageCorrect = 0;
    currentPageIncorrect = 0;
    lastAnimatedCharIndex = -1;
    
    pageStart = 0;
    
    // Update display
    wpmSpan.textContent = '0';
    accSpan.textContent = '0%';
    timerSpan.textContent = mode === 'time' ? timerSet : '0';
    messageDiv.style.display = 'block';
    inputBox.value = '';
    inputBox.disabled = false;
    inputBox.focus();
    
    // Remove any animation classes
    quoteDiv.classList.remove('green-flash');
    container.classList.remove('green-flash');
    
    // Generate new words
    generateWords();
    updateDisplaySlice();
}

function generateWords() {
    fullWords = [];
    // For time mode, generate more words (enough for the time limit)
    // For word mode, generate the selected number of words
    const targetWordCount = mode === 'time' ? 100 : wordCount;
    
    for (let i = 0; i < targetWordCount; i++) {
        const randomIndex = Math.floor(Math.random() * wordList.length);
        fullWords.push(wordList[randomIndex]);
    }
}

function updateDisplaySlice() {
    const remaining = fullWords.length - pageStart;
    const take = Math.min(remaining, pageSize);
    displayWords = fullWords.slice(pageStart, pageStart + take);
    
    // Clear the quote div
    quoteDiv.innerHTML = '';
    
    // If no more words (time mode edge case), generate more
    if (displayWords.length === 0 && mode === 'time') {
        generateMoreWordsForTimeMode();
        updateDisplaySlice();
        return;
    }
    
    // Build the complete text with words and spaces
    let fullText = '';
    
    displayWords.forEach((word, wordIndex) => {
        // Add word characters
        fullText += word;
        
        // Add space after word (except for the last word)
        if (wordIndex < displayWords.length - 1) {
            fullText += ' ';
        }
    });
    
    // Create spans for each character including spaces
    for (let i = 0; i < fullText.length; i++) {
        const charSpan = document.createElement('span');
        charSpan.textContent = fullText[i];
        charSpan.id = `char-${i}`;
        quoteDiv.appendChild(charSpan);
    }
}

// Generate more words specifically for time mode when running out
function generateMoreWordsForTimeMode() {
    // Add 50 more words to the existing list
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
    
    // Initial animation for starting
    triggerContainerAnimation('#47caff');
    
    if (mode === 'time') {
        timeLeft = timerSet;
        timerSpan.textContent = timeLeft;
        
        timerInterval = setInterval(() => {
            timeLeft--;
            
            // Ensure time doesn't go below 0
            if (timeLeft < 0) {
                timeLeft = 0;
            }
            
            timerSpan.textContent = timeLeft;
            
            // Update metrics during countdown
            updateMetrics();
            
            // Stop the test when time reaches 0
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                timerInterval = null;
                finishTest();
            }
        }, 1000);
    } else if (mode === 'words') {
        // For word mode, start counting up from 0
        timerInterval = setInterval(() => {
            if (totalTestStartTime) {
                const elapsedSeconds = Math.floor((new Date() - totalTestStartTime) / 1000);
                timerSpan.textContent = elapsedSeconds + 's';
                
                // Update metrics for word mode
                updateMetrics();
            }
        }, 1000);
    }
}

// Animation functions
function triggerCharAnimation(charIndex, isCorrect) {
    const charSpan = document.getElementById(`char-${charIndex}`);
    if (!charSpan) return;
    
    // Clear any existing animation class
    charSpan.classList.remove('char-flash-correct', 'char-flash-wrong');
    
    // Force reflow to restart animation
    void charSpan.offsetWidth;
    
    // Add appropriate animation class
    if (isCorrect) {
        charSpan.classList.add('char-flash-correct');
    } else {
        charSpan.classList.add('char-flash-wrong');
    }
    
    // Remove animation class after it completes
    setTimeout(() => {
        charSpan.classList.remove('char-flash-correct', 'char-flash-wrong');
    }, 300);
}

function triggerContainerAnimation(color = '#00ff99') {
    // Add animation class
    container.classList.add('green-flash');
    
    // Update the animation color
    container.style.setProperty('--flash-color', color);
    
    // Remove after animation completes
    if (animationTimeout) {
        clearTimeout(animationTimeout);
    }
    
    animationTimeout = setTimeout(() => {
        container.classList.remove('green-flash');
    }, 300);
}

// Input handling
function handleInput() {
    // Don't handle input if test is finished
    if (isTestFinished || !totalTestStartTime) return;
    
    const input = inputBox.value;
    const inputLength = input.length;
    
    // Get all character spans
    const charSpans = quoteDiv.querySelectorAll('span');
    let inputIndex = 0;
    currentPageCorrect = 0;
    currentPageIncorrect = 0;
    
    // Reset highlighting
    charSpans.forEach(span => {
        span.classList.remove('correct', 'wrong');
    });
    
    // Update character highlighting and track correctness
    charSpans.forEach((charSpan, i) => {
        const typedChar = input[i];
        
        if (typedChar === undefined) {
            return; // No more input
        }
        
        if (typedChar === charSpan.textContent) {
            charSpan.classList.add('correct');
            currentPageCorrect++;
            
            // Trigger animation for this character (correct)
            if (i > lastAnimatedCharIndex) {
                triggerCharAnimation(i, true);
                lastAnimatedCharIndex = i;
                
                // Also trigger container animation for correct characters
                if (i % 3 === 0) { // Every 3rd correct character for subtle feedback
                    triggerContainerAnimation('#00ff99');
                }
            }
        } else {
            charSpan.classList.add('wrong');
            currentPageIncorrect++;
            
            // Trigger animation for this character (wrong)
            if (i > lastAnimatedCharIndex) {
                triggerCharAnimation(i, false);
                lastAnimatedCharIndex = i;
                
                // Stronger container animation for errors
                triggerContainerAnimation('#ff5e5e');
            }
        }
        
        inputIndex++;
    });
    
    // If user deleted characters, update last animated index
    if (inputLength < lastAnimatedCharIndex) {
        lastAnimatedCharIndex = inputLength - 1;
    }
    
    // Update metrics after processing input
    updateMetrics();
    
    // Check if we need to move to next slice of words
    checkSliceCompletion(input);
}

function updateMetrics() {
    if (!totalTestStartTime) return;
    
    // Calculate TOTAL characters typed from BEGINNING of test
    const totalCorrect = correctCharsTotal + currentPageCorrect;
    const totalIncorrect = incorrectCharsTotal + currentPageIncorrect;
    const totalChars = totalCorrect + totalIncorrect;
    
    // Calculate elapsed time in minutes
    let elapsedTime;
    
    if (mode === 'time') {
        if (timeLeft > 0) {
            // Still counting down - calculate elapsed time
            elapsedTime = timerSet - timeLeft;
        } else if (timeLeft === 0 && started) {
            // Timer just hit 0 - use full timer duration
            elapsedTime = timerSet;
        } else {
            // Not started yet
            elapsedTime = 0;
        }
    } else {
        // Word mode - calculate actual elapsed time
        elapsedTime = (new Date() - totalTestStartTime) / 1000;
    }
    
    const elapsedMinutes = elapsedTime / 60;
    
    // Calculate WPM: (total correct characters / 5) / minutes
    let wpm = 0;
    if (elapsedMinutes > 0) {
        const wordsTyped = totalCorrect / 5;
        wpm = Math.round(wordsTyped / elapsedMinutes);
    }
    
    // Update WPM display
    wpmSpan.textContent = wpm;
    
    // Calculate accuracy FROM THE BEGINNING of test
    let accuracy = 0;
    if (totalChars > 0) {
        accuracy = Math.min(100, Math.round((totalCorrect / totalChars) * 100));
    }
    
    // Update accuracy display
    accSpan.textContent = accuracy + '%';
}

function checkSliceCompletion(input) {
    if (isTestFinished) return;
    
    const charSpans = quoteDiv.querySelectorAll('span');
    const totalChars = charSpans.length;
    
    // Check if user has typed all characters on current page
    if (input.length >= totalChars) {
        // Add current page stats to TOTAL cumulative stats
        correctCharsTotal += currentPageCorrect;
        incorrectCharsTotal += currentPageIncorrect;
        
        // Reset current page stats for next page
        currentPageCorrect = 0;
        currentPageIncorrect = 0;
        
        // Move to next page
        pageStart += displayWords.length;
        
        // Check if we need more words (especially for time mode)
        if (pageStart >= fullWords.length && mode === 'time') {
            generateMoreWordsForTimeMode();
        }
        
        // If there are more words available, load next page
        if (pageStart < fullWords.length) {
            // Move to next slice
            inputBox.value = '';
            lastAnimatedCharIndex = -1;
            updateDisplaySlice();
            
            // Trigger animation for page transition
            triggerContainerAnimation('#9a6cff');
            
            // Update metrics (accuracy should continue from total)
            updateMetrics();
        } else if (mode === 'words') {
            // Word mode: all words completed
            finishTest();
        }
    }
}

function finishTest() {
    // Prevent multiple calls to finishTest
    if (isTestFinished) return;
    isTestFinished = true;
    
    // Stop any running timer
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    // Disable input
    inputBox.disabled = true;
    
    // Calculate FINAL total from the BEGINNING of test
    const totalCorrect = correctCharsTotal + currentPageCorrect;
    const totalIncorrect = incorrectCharsTotal + currentPageIncorrect;
    const totalChars = totalCorrect + totalIncorrect;
    
    // Calculate final time in minutes
    let finalMinutes;
    
    if (mode === 'time') {
        finalMinutes = timerSet / 60; // Use the exact timer duration
    } else {
        const finalTime = ((new Date() - totalTestStartTime) / 1000) || 1;
        finalMinutes = finalTime / 60;
    }
    
    // Calculate final WPM
    const wordsTyped = totalCorrect / 5;
    const wpm = finalMinutes > 0 ? Math.round(wordsTyped / finalMinutes) : 0;
    
    // Calculate final accuracy FROM THE BEGINNING
    const accuracy = totalChars > 0 ? Math.min(100, Math.round((totalCorrect / totalChars) * 100)) : 0;
    
    // Update the stats display
    wpmSpan.textContent = wpm;
    accSpan.textContent = accuracy + '%';
    timerSpan.textContent = mode === 'time' ? '0s' : Math.round(finalMinutes * 60) + 's';
    
    // Force UI update
    setTimeout(() => {
        wpmSpan.textContent = wpm;
        accSpan.textContent = accuracy + '%';
    }, 100);
    
    // Show completion message
    quoteDiv.innerHTML = '';
    const completionMessage = document.createElement('div');
    completionMessage.style.textAlign = 'center';
    completionMessage.style.fontSize = '1.8rem';
    completionMessage.style.color = '#47caff';
    completionMessage.style.padding = '20px';
    completionMessage.innerHTML = mode === 'time' 
        ? `⏰ Time's up! ⏰<br><br>
           <div style="font-size: 2rem; color: #4cff88; font-weight: bold;">
           ${wpm} WPM<br>
           ${accuracy}% Accuracy
           </div><br>
           <div style="font-size: 1rem; color: #dbe4f3;">
           Total Characters: ${totalChars} (✓${totalCorrect} ✗${totalIncorrect})
           </div>
           <br>⚔️ Great job! ⚔️` 
        : `✅ Words finished! ✅<br><br>
           <div style="font-size: 2rem; color: #4cff88; font-weight: bold;">
           ${wpm} WPM<br>
           ${accuracy}% Accuracy
           </div><br>
           <div style="font-size: 1rem; color: #dbe4f3;">
           Total Characters: ${totalChars} (✓${totalCorrect} ✗${totalIncorrect})
           </div>
           <br>⚔️ Great job! ⚔️`;
    quoteDiv.appendChild(completionMessage);
    
    // Final celebration animation sequence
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
inputBox.addEventListener('keydown', (e) => {
    // Don't start if test is finished
    if (isTestFinished) return;
    
    // Start timer on first real keypress
    if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter' || e.key === ' ') {
        startTimerOnFirstKey();
    }
});

inputBox.addEventListener('input', handleInput);

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    reset();
});

// Make functions available globally for onclick attributes
window.toggleFocus = toggleFocus;
window.setMode = setMode;
window.setTimerOption = setTimerOption;
window.setWordCount = setWordCount;
window.reset = reset;
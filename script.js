class AirlockKeypad {
    constructor() {
        // Get configuration from config.js
        this.config = getConfig();
        this.correctCode = this.config.security.correctCode;
        this.currentInput = '';
        this.maxLength = 4;
        this.locked = false;
        this.failedAttempts = 0;
        this.lockoutEndTime = null;
        
        this.initElements();
        this.initEventListeners();
        this.initAudio();
        this.startLockoutTimer();
    }
    
    initElements() {
        this.digits = document.querySelectorAll('.digit');
        this.statusMessage = document.querySelector('.status-message');
        this.keys = document.querySelectorAll('.key');
        this.screen = document.querySelector('.screen');
    }
    
    initEventListeners() {
        this.keys.forEach(key => {
            key.addEventListener('click', (e) => this.handleKeyPress(e));
        });
        
        // Add keyboard support
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }
    
    initAudio() {
        // Create audio context for beep sounds
        this.audioContext = null;
        
        // Initialize audio context on first user interaction
        document.addEventListener('click', () => {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
        }, { once: true });
    }
    
    playBeep(frequency = 800, duration = 100) {
        if (!this.audioContext || !this.config.audio.enableSounds) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        oscillator.type = 'square'; // Retro square wave sound
        
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration / 1000);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration / 1000);
    }
    
    playErrorSound() {
        if (!this.audioContext || !this.config.audio.enableSounds) return;
        
        // Create a descending error sound using configured frequencies
        const frequencies = this.config.audio.errorFrequencies;
        frequencies.forEach((freq, index) => {
            setTimeout(() => this.playBeep(freq, 150), index * 100);
        });
    }
    
    playSuccessSound() {
        if (!this.audioContext || !this.config.audio.enableSounds) return;
        
        // Create an ascending success sound using configured frequencies
        const frequencies = this.config.audio.successFrequencies;
        frequencies.forEach((freq, index) => {
            setTimeout(() => this.playBeep(freq, 200), index * 150);
        });
    }
    
    handleKeyPress(event) {
        if (this.locked || this.isLockedOut()) return;
        
        const key = event.target;
        const value = key.dataset.value;
        
        // Add visual feedback
        this.addButtonFeedback(key);
        
        switch(value) {
            case 'clear':
                this.clearInput();
                this.playBeep(this.config.audio.clearBeepFrequency, 150);
                break;
            case 'enter':
                this.checkCode();
                break;
            default:
                if (value >= '0' && value <= '9') {
                    this.addDigit(value);
                    this.playBeep(this.config.audio.keyBeepFrequency, 80);
                }
                break;
        }
    }
    
    handleKeyboard(event) {
        if (this.locked || this.isLockedOut() || !this.config.advanced.enableKeyboard) return;
        
        const key = event.key;
        
        if (key >= '0' && key <= '9') {
            this.addDigit(key);
            this.playBeep(this.config.audio.keyBeepFrequency, 80);
            this.highlightKey(key);
        } else if (key === 'Enter') {
            event.preventDefault();
            this.checkCode();
            this.highlightKey('enter');
        } else if (key === 'Backspace' || key === 'Delete') {
            event.preventDefault();
            this.clearInput();
            this.playBeep(this.config.audio.clearBeepFrequency, 150);
            this.highlightKey('clear');
        }
    }
    
    highlightKey(value) {
        const key = document.querySelector(`[data-value="${value}"]`);
        if (key) {
            this.addButtonFeedback(key);
        }
    }
    
    addButtonFeedback(key) {
        key.classList.add('pressed');
        setTimeout(() => {
            key.classList.remove('pressed');
        }, this.config.advanced.buttonPressDelay);
    }
    
    addDigit(digit) {
        if (this.currentInput.length < this.maxLength) {
            this.currentInput += digit;
            this.updateDisplay();
        }
    }
    
    clearInput() {
        this.currentInput = '';
        this.updateDisplay();
        this.statusMessage.textContent = this.config.display.initialMessage;
        this.statusMessage.className = 'status-message';
    }
    
    updateDisplay() {
        this.digits.forEach((digitElement, index) => {
            if (index < this.currentInput.length) {
                digitElement.textContent = this.currentInput[index];
                digitElement.classList.add('filled');
            } else {
                digitElement.textContent = '-';
                digitElement.classList.remove('filled');
            }
        });
    }
    
    checkCode() {
        if (this.currentInput.length !== this.maxLength) {
            this.showMessage(this.config.display.incompleteMessage, 'error');
            this.playErrorSound();
            return;
        }
        
        if (this.currentInput === this.correctCode) {
            this.handleSuccess();
        } else {
            this.handleFailure();
        }
    }
    
    handleSuccess() {
        this.locked = true;
        this.failedAttempts = 0; // Reset failed attempts on success
        this.showMessage(this.config.display.successMessage, 'success');
        this.playSuccessSound();
        
        // Add screen flash effect
        this.screen.style.animation = 'none';
        this.screen.style.background = 'rgba(0, 255, 0, 0.1)';
        
        setTimeout(() => {
            this.screen.style.background = '';
            this.screen.style.animation = '';
        }, 2000);
        
        // Auto-reset after configured delay
        setTimeout(() => {
            this.reset();
        }, this.config.advanced.autoResetDelay);
    }
    
    handleFailure() {
        this.failedAttempts++;
        this.showMessage(this.config.display.failureMessage, 'error');
        this.playErrorSound();
        
        // Check if should trigger lockout
        if (this.config.security.maxAttempts > 0 && 
            this.failedAttempts >= this.config.security.maxAttempts) {
            this.triggerLockout();
            return;
        }
        
        // Add screen flash effect
        this.screen.style.background = 'rgba(255, 0, 0, 0.1)';
        
        setTimeout(() => {
            this.screen.style.background = '';
            this.clearInput();
        }, 1500);
    }
    
    showMessage(message, type) {
        this.statusMessage.textContent = message;
        this.statusMessage.className = `status-message ${type}`;
    }
    
    reset() {
        this.locked = false;
        this.failedAttempts = 0;
        this.lockoutEndTime = null;
        this.clearInput();
        this.screen.style.background = '';
        this.screen.style.animation = '';
    }
    
    triggerLockout() {
        if (this.config.security.lockoutDuration > 0) {
            this.lockoutEndTime = Date.now() + (this.config.security.lockoutDuration * 1000);
            this.showMessage(this.config.display.lockoutMessage, 'error');
            this.currentInput = '';
            this.updateDisplay();
        }
    }
    
    isLockedOut() {
        if (!this.lockoutEndTime) return false;
        
        if (Date.now() < this.lockoutEndTime) {
            const remainingTime = Math.ceil((this.lockoutEndTime - Date.now()) / 1000);
            this.showMessage(`${this.config.display.lockoutMessage} (${remainingTime}s)`, 'error');
            return true;
        } else {
            // Lockout expired
            this.lockoutEndTime = null;
            this.failedAttempts = 0;
            this.clearInput();
            return false;
        }
    }
    
    startLockoutTimer() {
        // Update lockout display every second
        setInterval(() => {
            if (this.lockoutEndTime && Date.now() < this.lockoutEndTime) {
                const remainingTime = Math.ceil((this.lockoutEndTime - Date.now()) / 1000);
                this.showMessage(`${this.config.display.lockoutMessage} (${remainingTime}s)`, 'error');
            } else {
                this.showMessage(this.config.display.initialMessage, '');
            }
        }, 1000);
    }
    
    // Method to change the code (for testing purposes)
    setCode(newCode) {
        if (newCode && newCode.length === 4 && /^\d+$/.test(newCode)) {
            this.correctCode = newCode;
            this.config.security.correctCode = newCode;
            console.log(`Airlock code changed to: ${newCode}`);
        } else {
            console.error('Invalid code format. Must be 4 digits.');
        }
    }
}

// Initialize the keypad when the page loads
document.addEventListener('DOMContentLoaded', () => {
    // Apply configuration first
    if (validateConfiguration()) {
        applyConfiguration();
    }
    
    const keypad = new AirlockKeypad();
    
    // Make keypad accessible globally for testing
    window.airlockKeypad = keypad;
    
    // Add some console instructions for testing
    const config = getConfig();
    console.log('🚀 Airlock Keypad Interface Loaded');
    console.log(`💡 Current code is: ${config.security.correctCode}`);
    console.log('🔧 Change code with: airlockKeypad.setCode("1234")');
    console.log('⚙️ Update config with: updateConfig("company.name", "NEW COMPANY")');
    console.log('🎮 Use mouse, touch, or keyboard to interact');
});

// Add some easter eggs and additional functionality
document.addEventListener('keydown', (event) => {
    // Konami code easter egg (if enabled in config)
    const config = getConfig();
    if (!config.advanced.enableKonamiCode) return;
    
    if (!window.konamiSequence) {
        window.konamiSequence = [];
    }
    
    const konamiCode = [
        'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
        'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
        'KeyB', 'KeyA'
    ];
    
    window.konamiSequence.push(event.code);
    
    if (window.konamiSequence.length > konamiCode.length) {
        window.konamiSequence.shift();
    }
    
    if (window.konamiSequence.length === konamiCode.length &&
        window.konamiSequence.every((code, index) => code === konamiCode[index])) {
        
        // Easter egg: Change to configured override code
        window.airlockKeypad.setCode(config.advanced.konamiCodeOverride);
        window.airlockKeypad.showMessage('KONAMI MODE', 'success');
        window.airlockKeypad.playSuccessSound();
        
        window.konamiSequence = [];
    }
});
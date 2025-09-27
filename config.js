// Airlock Keypad Configuration
// Edit these values to customize your airlock interface

const AirlockConfig = {
    // Company Information
    company: {
        name: "KELLAND MINING COMPANY",
        operation: "DEEP SPACE OPERATIONS"
    },
    
    // Airlock Information
    airlock: {
        name: "AIRLOCK",
        number: "2"
    },
    
    // Security Settings
    security: {
        correctCode: "1701", // 4-digit code
        maxAttempts: 3,      // Maximum failed attempts before lockout (0 = unlimited)
        lockoutDuration: 30  // Lockout duration in seconds
    },
    
    // Display Settings
    display: {
        initialMessage: "ENTER CODE",
        successMessage: "AIRLOCK OPEN", 
        failureMessage: "ACCESS DENIED",
        incompleteMessage: "INCOMPLETE CODE",
        lockoutMessage: "SYSTEM LOCKED"
    },
    
    // Visual Settings
    visual: {
        logoIcon: "▗▖▚▟▘▗▖▚▟▘▗",
        logoIconBottom: "▚▟▘▗▖▚▟▘▗▖▚",
        enableScanlines: true,
        enableScreenFlicker: true,
        enableGlowEffects: true
    },
    
    // Audio Settings
    audio: {
        enableSounds: true,
        keyBeepFrequency: 600,
        clearBeepFrequency: 300,
        successFrequencies: [400, 500, 600, 800],
        errorFrequencies: [400, 350, 300, 250]
    },
    
    // Advanced Settings
    advanced: {
        enableKonamiCode: true,
        konamiCodeOverride: "1337",
        enableKeyboard: true,
        autoResetDelay: 5000, // Auto-reset after success (ms)
        buttonPressDelay: 150 // Visual button press duration (ms)
    }
};

// Apply configuration to the interface
function applyConfiguration() {
    // Update company information
    updateCompanyInfo();
    
    // Update airlock information
    updateAirlockInfo();
    
    // Update display messages
    updateDisplayMessages();
    
    // Update visual elements
    updateVisualElements();
}

function updateCompanyInfo() {
    const companyNameElements = document.querySelectorAll('.company-name');
    const companyTaglineElements = document.querySelectorAll('.company-tagline');
    
    // Split company name into words for vertical display
    const companyWords = AirlockConfig.company.name.split(' ');
    const operationWords = AirlockConfig.company.operation.split(' ');
    
    // Update company name elements
    companyNameElements.forEach((element, index) => {
        if (companyWords[index]) {
            element.textContent = companyWords[index];
        } else {
            element.style.display = 'none';
        }
    });
    
    // Update operation tagline elements
    companyTaglineElements.forEach((element, index) => {
        if (operationWords[index]) {
            element.textContent = operationWords[index];
        } else {
            element.style.display = 'none';
        }
    });
}

function updateAirlockInfo() {
    const airlockLetters = AirlockConfig.airlock.name.split('');
    const titleElements = document.querySelectorAll('.title h1');
    const numberElement = document.querySelector('.airlock-number');
    
    // Update airlock name letters
    titleElements.forEach((element, index) => {
        if (airlockLetters[index]) {
            element.textContent = airlockLetters[index];
            element.style.display = 'block';
        } else {
            element.style.display = 'none';
        }
    });
    
    // Update airlock number
    if (numberElement) {
        numberElement.textContent = AirlockConfig.airlock.number;
    }
    
    // Update page title
    document.title = `${AirlockConfig.airlock.name} ${AirlockConfig.airlock.number} - Keypad Interface`;
}

function updateDisplayMessages() {
    const statusMessage = document.querySelector('.status-message');
    if (statusMessage) {
        statusMessage.textContent = AirlockConfig.display.initialMessage;
    }
}

function updateVisualElements() {
    const logoIcons = document.querySelectorAll('.logo-icon');
    
    if (logoIcons.length >= 1 && AirlockConfig.visual.logoIcon) {
        logoIcons[0].textContent = AirlockConfig.visual.logoIcon;
    }
    
    if (logoIcons.length >= 2 && AirlockConfig.visual.logoIconBottom) {
        logoIcons[1].textContent = AirlockConfig.visual.logoIconBottom;
    }
    
    // Toggle visual effects based on configuration
    const scanlines = document.querySelector('.scanlines');
    const screen = document.querySelector('.screen');
    
    if (!AirlockConfig.visual.enableScanlines && scanlines) {
        scanlines.style.display = 'none';
    }
    
    if (!AirlockConfig.visual.enableScreenFlicker && screen) {
        screen.style.animation = 'none';
    }
}

// Utility function to validate configuration
function validateConfiguration() {
    const errors = [];
    
    // Validate code format
    if (!/^\d{4}$/.test(AirlockConfig.security.correctCode)) {
        errors.push('Security code must be exactly 4 digits');
    }
    
    // Validate company name
    if (!AirlockConfig.company.name.trim()) {
        errors.push('Company name cannot be empty');
    }
    
    // Validate airlock name
    if (!AirlockConfig.airlock.name.trim()) {
        errors.push('Airlock name cannot be empty');
    }
    
    if (errors.length > 0) {
        console.warn('Configuration validation errors:', errors);
        return false;
    }
    
    return true;
}

// Helper function to get configuration values
function getConfig() {
    return AirlockConfig;
}

// Helper function to update configuration at runtime
function updateConfig(path, value) {
    const keys = path.split('.');
    let current = AirlockConfig;
    
    for (let i = 0; i < keys.length - 1; i++) {
        if (!(keys[i] in current)) {
            current[keys[i]] = {};
        }
        current = current[keys[i]];
    }
    
    current[keys[keys.length - 1]] = value;
    
    // Re-apply configuration
    if (validateConfiguration()) {
        applyConfiguration();
        console.log(`Configuration updated: ${path} = ${value}`);
    }
}

// Export for use by main script
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AirlockConfig, applyConfiguration, validateConfiguration, getConfig, updateConfig };
}
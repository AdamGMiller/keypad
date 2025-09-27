# Airlock Keypad Interface

A retro-futuristic airlock keypad interface inspired by classic sci-fi films like Aliens and Outland.

## Features

- 🎨 CRT-style display with scanlines and screen flicker effects
- 🔊 Tactile button feedback with customizable beep sounds
- 🔒 Configurable security features including lockout protection
- ⌨️ Mouse, touch, and keyboard input support
- 📱 Responsive design for various screen sizes
- 🎮 Easter egg Konami code support
- ⚙️ Fully customizable via configuration file

## Configuration

Edit `config.js` to customize your airlock interface:

### Company Information
```javascript
company: {
    name: "KELLAND MINING COMPANY",
    operation: "DEEP SPACE OPERATIONS"
}
```

### Airlock Settings
```javascript
airlock: {
    name: "AIRLOCK",
    number: "2"
}
```

### Security Settings
```javascript
security: {
    correctCode: "1701",    // 4-digit access code
    maxAttempts: 3,         // Max failed attempts (0 = unlimited)
    lockoutDuration: 30     // Lockout duration in seconds
}
```

### Display Messages
```javascript
display: {
    initialMessage: "ENTER CODE",
    successMessage: "AIRLOCK OPEN",
    failureMessage: "ACCESS DENIED",
    incompleteMessage: "INCOMPLETE CODE",
    lockoutMessage: "SYSTEM LOCKED"
}
```

### Visual Effects
```javascript
visual: {
    logoIcon: "▗▖▚▟▘▗▖▚▟▘▗",
    logoIconBottom: "▚▟▘▗▖▚▟▘▗▖▚",
    enableScanlines: true,
    enableScreenFlicker: true,
    enableGlowEffects: true
}
```

### Audio Settings
```javascript
audio: {
    enableSounds: true,
    keyBeepFrequency: 600,
    clearBeepFrequency: 300,
    successFrequencies: [400, 500, 600, 800],
    errorFrequencies: [400, 350, 300, 250]
}
```

## Runtime Configuration

You can also change settings while the interface is running:

```javascript
// Change company name
updateConfig("company.name", "WEYLAND-YUTANI CORP");

// Change access code
updateConfig("security.correctCode", "1234");

// Change airlock name
updateConfig("airlock.name", "HANGAR BAY");

// Change airlock number
updateConfig("airlock.number", "7");

// Disable sounds
updateConfig("audio.enableSounds", false);
```

## Usage

1. Open `index.html` in a web browser
2. Enter the 4-digit access code (default: 1701)
3. Use mouse/touch to click buttons or keyboard for input
4. Press ENT to submit code, CLR to clear

### Keyboard Controls
- **0-9**: Enter digits
- **Enter**: Submit code
- **Backspace/Delete**: Clear input
- **Konami Code**: ↑↑↓↓←→←→BA (Easter egg)

## Files

- `index.html` - Main interface structure
- `style.css` - CRT styling and visual effects
- `script.js` - Core functionality and interaction logic
- `config.js` - Configuration system and settings

## Customization Examples

### Corporate Theme
```javascript
updateConfig("company.name", "UMBRELLA CORPORATION");
updateConfig("company.operation", "BIOTECH DIVISION");
updateConfig("airlock.name", "LAB ACCESS");
updateConfig("security.correctCode", "0666");
```

### Military Theme
```javascript
updateConfig("company.name", "UNITED COLONIES");
updateConfig("company.operation", "MARINE COMMAND");
updateConfig("airlock.name", "BUNKER");
updateConfig("security.correctCode", "2157");
```

### Mining Theme (Default)
```javascript
updateConfig("company.name", "KELLAND MINING COMPANY");
updateConfig("company.operation", "DEEP SPACE OPERATIONS");
updateConfig("airlock.name", "AIRLOCK");
updateConfig("security.correctCode", "1701");
```

## Browser Compatibility

Works in all modern browsers that support:
- CSS Grid
- Web Audio API
- ES6 Classes
- CSS Animations

## License

Open source - feel free to modify and use for your projects!
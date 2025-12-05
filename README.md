# Pomodoro Timer Web Application

A simple, elegant Pomodoro timer built with vanilla HTML, CSS, and JavaScript. No frameworks, no backend, no dependencies - just a clean, functional timer that works anywhere.

## 🎯 Features

- **Classic Pomodoro Timer**: Work sessions, short breaks, and long breaks
- **Visual Progress**: Animated pie chart showing remaining time
- **Audio Notification**: Buzzer sound when timer completes
- **Configurable Timers**: Customize duration for work, short break, and long break
- **Theme Support**: Toggle between dark and light modes
- **Persistent Settings**: Configurations saved in browser's localStorage
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **No Login Required**: Completely client-side, no user accounts needed

## 🛠️ Technical Stack

- **HTML5**: Semantic markup for structure
- **CSS3**: Modern styling with CSS variables for theming
- **Vanilla JavaScript**: No frameworks or libraries
- **localStorage**: For persisting user preferences
- **Web Audio API**: For notification sounds
- **SVG**: For pie chart visualization

## 📁 Project Structure

```
pomodoro-timer/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # All styling and themes
├── js/
│   └── app.js          # Timer logic and functionality
├── assets/
│   └── buzzer.mp3      # Notification sound (optional)
└── README.md           # This file
```

## 🎮 How to Use

1. **Open the application**: Simply open `index.html` in a web browser
2. **Start a session**: Click the "Start" button to begin a work session
3. **Watch progress**: The pie chart fills as time progresses
4. **Take breaks**: Timer automatically switches to break after work session
5. **Customize**: Click settings to adjust timer durations
6. **Switch themes**: Toggle between dark and light mode

## ⚙️ Default Configuration

- **Work Session**: 25 minutes
- **Short Break**: 5 minutes
- **Long Break**: 15 minutes
- **Long Break Interval**: After 4 work sessions

## 🎨 Design Principles

- **Minimalist**: Clean, distraction-free interface
- **Intuitive**: Self-explanatory controls
- **Accessible**: Works for all users
- **Fast**: Instant loading, no dependencies
- **Reliable**: Works offline after first load

## 🌐 Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Android)

## 📝 Implementation Notes

### Timer Accuracy
Uses `setInterval` with 1-second precision. For production use requiring exact accuracy, consider using `requestAnimationFrame` with timestamp comparison.

### Data Persistence
Settings are stored in localStorage. Clearing browser data will reset to defaults.

### Audio Playback
May require user interaction before playing sounds (browser autoplay policies).

## 📄 License

Free to use and modify. No attribution required.

## 👨‍💻 Development

To run this application:
1. Clone or download the repository
2. Open `index.html` in your browser
3. No build process or server required!

---

**Built with ❤️ using vanilla web technologies**

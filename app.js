// App State Management
const state = {
    currentMode: 'numbers', // 'numbers', 'colors', 'days', 'dice'
    currentAngle: 0,
    isSpinning: false,
    soundEnabled: true,
    audioContextInitialized: false
};

// Web Audio API Context
let audioCtx = null;

// Mode Configurations
const modes = {
    numbers: {
        title: 'Sayı Çarkı',
        description: 'Şanslı sayınız belirlendi!',
        segments: [
           { text: '1', color: 'hsl(0, 0%, 48%)' },
            { text: '2', color: 'hsl(0, 0%, 48%)' },
            { text: '3', color: 'hsl(0, 0%, 48%)' },
            { text: '4', color: 'hsl(0, 0%, 48%)' },
            { text: '5', color: 'hsl(0, 0%, 48%)' },
            { text: '6', color: 'hsl(0, 0%, 48%)' },
            { text: '7', color: 'hsl(0, 0%, 48%)' },
            { text: '8', color: 'hsl(0, 0%, 48%)' },
            { text: '9', color: 'hsl(0, 0%, 48%)' },
            { text: '10', color: 'hsl(0, 0%, 48%)' }
        ]
    },
    colors: {
        title: 'Renk Çarkı',
        description: 'Şanslı renginiz belirlendi!',
        segments: [
            { text: 'Kırmızı', color: '#ff3b30', hex: '#ff3b30' },
            { text: 'Turuncu', color: '#ff9500', hex: '#ff9500' },
            { text: 'Sarı', color: '#ffcc00', hex: '#ffcc00' },
            { text: 'Yeşil', color: '#34c759', hex: '#34c759' },
            { text: 'Siyah', color: '#000000', hex: '#000000' },
            { text: 'Mavi', color: '#007aff', hex: '#007aff' },
            { text: 'Lacivert', color: '#5856d6', hex: '#5856d6' },
            { text: 'Mor', color: '#8a2be2', hex: '#8a2be2' },
            { text: 'Pembe', color: '#ff2d55', hex: '#ff2d55' },
            { text: 'Kahverengi', color: '#4b371c', hex: '#4b371c' },
            { text: 'Beyaz', color: '#ffffff', hex: '#ffffff', textColor: '#06020f' }
        ]
    },
    days: {
        title: 'Gün Çarkı',
        description: 'Şanslı gününüz belirlendi!',
        segments: [
            { text: 'Pazartesi', color: 'hsl(235, 100%, 50%)' },
            { text: 'Salı', color: 'hsl(232, 85%, 55%)' },
            { text: 'Çarşamba', color: 'hsl(226, 85%, 55%)' },
            { text: 'Perşembe', color: 'hsl(229, 85%, 55%)' },
            { text: 'Cuma', color: 'hsl(225, 85%, 55%)' },
            { text: 'Cumartesi', color: 'hsl(220, 85%, 55%)' },
            { text: 'Pazar', color: 'hsl(218, 85%, 55%)' }
        ]
    },
    dice: {
        title: 'Zar Çarkı',
        description: 'Zarınız atıldı!',
        segments: [
            { text: '⚀ 1', color: 'hsl(0, 0%, 0%)' },
            { text: '⚁ 2', color: 'hsl(0, 0%, 0%)' },
            { text: '⚂ 3', color: 'hsl(0, 0%, 0%)' },
            { text: '⚃ 4', color: 'hsl(0, 0%, 0%)' },
            { text: '⚄ 5', color: 'hsl(0, 0%, 0%)' },
            { text: '⚅ 6', color: 'hsl(0, 0%, 0%)' }
        ]
    }
};

// DOM Elements
const canvas = document.getElementById('wheel-canvas');
const ctx = canvas.getContext('2d');
const wheelContainer = document.getElementById('wheel-container');
const btnSpin = document.getElementById('btn-spin');
const btnSound = document.getElementById('btn-sound');
const soundIconOn = btnSound.querySelector('.sound-icon-on');
const soundIconOff = btnSound.querySelector('.sound-icon-off');
const pointer = document.querySelector('.wheel-pointer');
const resultContainer = document.getElementById('result-container');
const resultText = document.getElementById('result-text');
const resultDescription = document.getElementById('result-description');
const btnCloseResult = document.getElementById('btn-close-result');
const modeButtons = document.querySelectorAll('.mode-btn');

// Setup high-DPI canvas
function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    drawWheel();
}

// Draw the wheel segments
function drawWheel() {
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(cx, cy) - 10;
    
    ctx.clearRect(0, 0, width, height);
    
    const segments = modes[state.currentMode].segments;
    const numSegments = segments.length;
    const arcAngle = (2 * Math.PI) / numSegments;
    
    // Draw slices
    for (let i = 0; i < numSegments; i++) {
        const seg = segments[i];
        const angle = state.currentAngle + i * arcAngle;
        
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, angle, angle + arcAngle);
        ctx.closePath();
        
        // Fill wedge
        ctx.fillStyle = seg.color;
        ctx.fill();
        
        // Slice border lines
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Render text
        ctx.save();
        ctx.translate(cx, cy);
        // Position rotation in the middle of the segment
        ctx.rotate(angle + arcAngle / 2);
        
        // Text styling
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Calculate dynamically scaled font size based on current wheel radius (desktop baseline ~210px)
        const scaleFactor = radius / 210;
        let baseFontSize = 18;
        if (state.currentMode === 'days') baseFontSize = 13;
        if (state.currentMode === 'colors') baseFontSize = 12;
        if (state.currentMode === 'dice') baseFontSize = 22;
        
        const fontSize = Math.max(9, Math.floor(baseFontSize * scaleFactor));
        
        ctx.font = `800 ${fontSize}px 'Outfit', sans-serif`;
        ctx.fillStyle = seg.textColor || '#ffffff';
        
        // Shadow for text legibility
        ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;
        
        // Draw text perfectly centered in the printable slice area
        // Inner ring radius is 48px, outer is radius. Midpoint is (54 + radius) / 2
        ctx.fillText(seg.text, (54 + radius) / 2, 0);
        ctx.restore();
    }
    
    // Draw outer dark border ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 4;
    ctx.stroke();
    
    // Draw central decorative inner ring
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, 2 * Math.PI);
    ctx.fillStyle = '#0f0c1b';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 3;
    ctx.stroke();
}

// AudioContext initialization on first user gesture
function initAudio() {
    if (state.audioContextInitialized) return;
    try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        state.audioContextInitialized = true;
    } catch (e) {
        console.warn('AudioContext is not supported on this browser.', e);
    }
}

// Sound Effects generator using Web Audio API
function playTickSound() {
    if (!state.soundEnabled || !audioCtx) return;
    
    // Resume context if suspended (common browser security policy)
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    
    try {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(950, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(180, audioCtx.currentTime + 0.04);
        
        gainNode.gain.setValueAtTime(0.06, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.05);
    } catch (e) {
        console.error('Error playing tick sound:', e);
    }
}

function playWinSound() {
    if (!state.soundEnabled || !audioCtx) return;
    
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    
    try {
        // Melodic major arpeggio sound (C major chord progression)
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C5, E5, G5, C6, E6
        
        notes.forEach((freq, idx) => {
            const time = audioCtx.currentTime + idx * 0.09;
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            // Triangle/Sine mix gives a sweet bell sound
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, time);
            
            gainNode.gain.setValueAtTime(0.1, time);
            gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
            
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.start(time);
            osc.stop(time + 0.4);
        });
    } catch (e) {
        console.error('Error playing win sound:', e);
    }
}

// Pointer wiggle animation triggers tick
function triggerPointerWiggle() {
    pointer.classList.remove('tick');
    // Force browser reflow to reset CSS transition
    void pointer.offsetWidth;
    pointer.classList.add('tick');
}

// Custom Confetti Particle Burst for Results
function launchConfetti() {
    const container = document.getElementById('confetti-canvas-container');
    container.innerHTML = '';
    
    const colors = ['#8a2be2', '#00f2fe', '#ff007f', '#ffcc00', '#34c759', '#ff9500'];
    const particleCount = 80;
    
    for (let i = 0; i < particleCount; i++) {
        const p = document.createElement('div');
        p.classList.add('confetti-piece');
        
        // Random dimensions
        const width = Math.random() * 8 + 4;
        const height = Math.random() * 10 + 6;
        p.style.width = `${width}px`;
        p.style.height = `${height}px`;
        
        // Random colors
        p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Random starting positions (radial spread from center of container)
        const left = 50; // Center percent
        const top = 40;  // Center percent
        p.style.left = `${left}%`;
        p.style.top = `${top}%`;
        
        // Randomize physics
        const angle = Math.random() * 360;
        const speed = Math.random() * 15 + 10;
        const gravity = 0.4;
        const rotSpeed = Math.random() * 360 - 180;
        
        let posX = 0;
        let posY = 0;
        let velX = Math.cos(angle * Math.PI / 180) * speed;
        let velY = Math.sin(angle * Math.PI / 180) * speed - 5; // initial upward velocity
        let rotation = 0;
        
        let opacity = 1;
        
        container.appendChild(p);
        
        // Frame animation for each particle
        function updateParticle() {
            velY += gravity;
            posX += velX;
            posY += velY;
            rotation += rotSpeed * 0.05;
            
            // Slow down horizontal speed slowly
            velX *= 0.98;
            
            p.style.transform = `translate(${posX}px, ${posY}px) rotate(${rotation}deg)`;
            
            // Fade out particles near bottom of card
            if (posY > 250) {
                opacity -= 0.05;
                p.style.opacity = opacity;
            }
            
            if (opacity > 0 && posY < 400) {
                requestAnimationFrame(updateParticle);
            } else {
                p.remove();
            }
        }
        
        // Stagger particle start slightly
        setTimeout(() => {
            requestAnimationFrame(updateParticle);
        }, Math.random() * 100);
    }
}

// Spin Physics and Loop
function spin() {
    if (state.isSpinning) return;
    
    initAudio();
    state.isSpinning = true;
    btnSpin.disabled = true;
    wheelContainer.classList.add('spinning');
    
    const segments = modes[state.currentMode].segments;
    const numSegments = segments.length;
    const segmentAngle = (2 * Math.PI) / numSegments;
    
    // Physics variables
    const startTime = performance.now();
    const duration = 4500 + Math.random() * 1500; // 4.5 to 6 seconds duration
    const startAngle = state.currentAngle;
    
    // Multi revolutions + random extra slice position offset
    const spins = 6 + Math.floor(Math.random() * 5); // 6 to 10 full spins
    const targetAngle = startAngle + (spins * 2 * Math.PI) + (Math.random() * 2 * Math.PI);
    
    let lastSegmentIndex = -1;
    
    function animateSpin(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease Out Cubic: 1 - (1 - x)^3
        const easeOut = 1 - Math.pow(1 - progress, 3);
        state.currentAngle = startAngle + (targetAngle - startAngle) * easeOut;
        
        // Draw the wheel at current rotation
        drawWheel();
        
        // Calculate segment currently pointing at 12 o'clock (pointer)
        // Pointer is at -90 degrees (i.e. -Math.PI / 2 global angle)
        // localAngle = (-Math.PI/2 - currentAngle) % 2PI
        let localAngle = (-Math.PI / 2 - state.currentAngle) % (2 * Math.PI);
        if (localAngle < 0) localAngle += 2 * Math.PI;
        
        const currentSegmentIndex = Math.floor(localAngle / segmentAngle);
        
        // Play tick sound & trigger pointer movement when passing segment boundary
        if (currentSegmentIndex !== lastSegmentIndex) {
            playTickSound();
            triggerPointerWiggle();
            lastSegmentIndex = currentSegmentIndex;
        }
        
        if (progress < 1) {
            requestAnimationFrame(animateSpin);
        } else {
            // Spin ended
            state.isSpinning = false;
            btnSpin.disabled = false;
            wheelContainer.classList.remove('spinning');
            
            // Trigger pointer bounce one last time
            triggerPointerWiggle();
            
            // Resolve final winner
            const finalWinner = segments[currentSegmentIndex];
            showResult(finalWinner);
        }
    }
    
    requestAnimationFrame(animateSpin);
}

// Display Winner Overlay card
function showResult(winner) {
    playWinSound();
    
    // Result Text settings
    resultText.innerText = winner.text;
    resultDescription.innerText = modes[state.currentMode].description;
    
    // Custom styling depending on the mode
    if (state.currentMode === 'colors') {
        // Color text itself and give it a drop shadow matching the color
        resultText.style.color = winner.hex;
        resultText.style.textShadow = `0 0 20px ${winner.hex}66`;
    } else {
        // Default glowing text
        resultText.style.color = '#ffffff';
        resultText.style.textShadow = `0 0 15px var(--clr-primary-glow)`;
    }
    
    // Reveal Modal Overlay
    resultContainer.classList.remove('hidden');
    
    // Launch particles burst
    launchConfetti();
}

// Event Listeners
function setupEventListeners() {
    // Spin button click
    btnSpin.addEventListener('click', () => {
        spin();
    });
    
    // Category tabs / Mode selections
    modeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (state.isSpinning) return;
            
            initAudio();
            
            // Remove active class from all
            modeButtons.forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked button
            const selectedBtn = e.currentTarget;
            selectedBtn.classList.add('active');
            
            // Set state mode
            state.currentMode = selectedBtn.dataset.mode;
            
            // Reset wheel angle and redraw
            state.currentAngle = 0;
            drawWheel();
        });
    });
    
    // Sound On/Off control
    btnSound.addEventListener('click', () => {
        initAudio();
        state.soundEnabled = !state.soundEnabled;
        
        if (state.soundEnabled) {
            soundIconOn.classList.remove('hidden');
            soundIconOff.classList.add('hidden');
        } else {
            soundIconOn.classList.add('hidden');
            soundIconOff.classList.remove('hidden');
        }
    });
    
    // Close Result Overlay Modal
    btnCloseResult.addEventListener('click', () => {
        resultContainer.classList.add('hidden');
    });
    
    // Close modal on click outside result card (overlay area)
    resultContainer.addEventListener('click', (e) => {
        if (e.target === resultContainer) {
            resultContainer.classList.add('hidden');
        }
    });
    
    // Canvas resizing / High-DPI optimization
    window.addEventListener('resize', resizeCanvas);
}

// Init Application
function init() {
    // Initial draw
    resizeCanvas();
    setupEventListeners();
}

// Trigger initialization
document.addEventListener('DOMContentLoaded', init);
// Backup window load initialization in case DOMContentLoaded already fired
if (document.readyState === 'complete' || document.readyState === 'interactive') {
    init();
}

// Navigation
function navigateTo(algorithm) {
    const pages = {
        'fcfs': 'pages/fcfs.html',
        'sjf': 'pages/sjf.html',
        'rr': 'pages/rr.html',
        'priority': 'pages/priority.html',
        'srtf': 'pages/srtf.html',
        'rl': 'pages/rl.html'
    };
    
    window.location.href = pages[algorithm];
}

// Back to home
function goHome() {
    window.location.href = '../index.html';
}

// Initialize tooltips
document.addEventListener('DOMContentLoaded', function() {
    // Initialize particles for AI page
    if (document.getElementById('particles-container')) {
        createParticles();
    }
    
    // Initialize any page-specific functionality
    const algorithm = window.location.pathname.split('/').pop().replace('.html', '');
    if (algorithm !== 'index' && algorithm) {
        initializeAlgorithmPage(algorithm);
    }
});

function createParticles() {
    const container = document.getElementById('particles-container');
    if (!container) return;
    
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = ${Math.random() * 100}%;
        particle.style.top = ${Math.random() * 100}%;
        particle.style.animationDelay = ${Math.random() * 3}s;
        particle.style.animationDuration = ${2 + Math.random() * 3}s;
        container.appendChild(particle);
    }
}

function initializeAlgorithmPage(algorithm) {
    // Set page title
    const titles = {
        'fcfs': 'First Come First Serve',
        'sjf': 'Shortest Job First',
        'rr': 'Round Robin',
        'priority': 'Priority Scheduling',
        'srtf': 'Shortest Remaining Time First',
        'rl': 'AI-Powered Scheduler'
    };
    
    document.title = ${titles[algorithm]} - CPU Scheduling Visualizer;
    
    // Initialize input fields
    if (algorithm !== 'rl') {
        addProcessInput();
        setupVideoExplanation(algorithm);
    }
}

// Add process input dynamically
let processCount = 0;
function addProcessInput() {
    processCount++;
    const processList = document.getElementById('process-list');
    if (!processList) return;
    
    const processDiv = document.createElement('div');
    processDiv.className = 'process-item';
    processDiv.id = process-${processCount};
    
    let html = `
        <div class="process-header">
            <h4><i class="fas fa-microchip"></i> Process ${processCount}</h4>
        </div>
        <div class="form-group">
            <label>Process ID</label>
            <input type="text" value="P${processCount}" readonly>
        </div>
        <div class="form-group">
            <label>Arrival Time</label>
            <input type="number" class="arrival-time" value="${Math.floor(Math.random() * 5)}" min="0">
        </div>
        <div class="form-group">
            <label>Burst Time</label>
            <input type="number" class="burst-time" value="${Math.floor(Math.random() * 10) + 1}" min="1">
        </div>
    `;
    
    if (document.getElementById('priority-input')) {
        html += `
            <div class="form-group">
                <label>Priority</label>
                <input type="number" class="priority" value="${Math.floor(Math.random() * 5) + 1}" min="1">
            </div>
        `;
    }
    
    html += `
        <button class="btn btn-danger" onclick="removeProcess(${processCount})">
            <i class="fas fa-trash"></i> Remove
        </button>
    `;
    
    processDiv.innerHTML = html;
    processList.appendChild(processDiv);
    
    // Add animation
    processDiv.style.opacity = '0';
    processDiv.style.transform = 'translateY(20px)';
    setTimeout(() => {
        processDiv.style.transition = 'all 0.3s ease';
        processDiv.style.opacity = '1';
        processDiv.style.transform = 'translateY(0)';
    }, 10);
}

function removeProcess(id) {
    const processDiv = document.getElementById(process-${id});
    if (processDiv) {
        processDiv.style.transform = 'translateX(-100%)';
        processDiv.style.opacity = '0';
        setTimeout(() => {
            processDiv.remove();
            processCount--;
        }, 300);
    }
}

function setupVideoExplanation(algorithm) {
    const videoContainer = document.getElementById('video-explanation');
    if (!videoContainer) return;
    
    const videos = {
        'fcfs': 'https://www.youtube.com/embed/',
        'sjf': 'https://www.youtube.com/embed/',
        'rr': 'https://www.youtube.com/embed/',
        'priority': 'https://www.youtube.com/embed/',
        'srtf': 'https://www.youtube.com/embed/'
    };
    
    videoContainer.innerHTML = `
        <div class="video-placeholder">
            <div class="video-icon">
                <i class="fas fa-play-circle"></i>
            </div>
            <h4>Video Explanation Coming Soon</h4>
            <p>Animated walkthrough of ${algorithm.toUpperCase()} algorithm</p>
        </div>
    `;
}
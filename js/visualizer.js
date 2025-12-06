// Global variables
let currentGanttChart = null;
let currentProcesses = [];
let animationSpeed = 1000;

// Initialize visualization
function initializeVisualizer() {
    // Add event listeners
    const addProcessBtn = document.getElementById('add-process');
    const simulateBtn = document.getElementById('simulate');
    const resetBtn = document.getElementById('reset');
    
    if (addProcessBtn) {
        addProcessBtn.addEventListener('click', () => addProcessInput());
    }
    
    if (simulateBtn) {
        simulateBtn.addEventListener('click', simulateScheduling);
    }
    
    if (resetBtn) {
        resetBtn.addEventListener('click', resetSimulation);
    }
    
    // Add initial processes
    for (let i = 0; i < 3; i++) {
        addProcessInput();
    }
}

// Collect process data
function collectProcessData() {
    const processes = [];
    const processItems = document.querySelectorAll('.process-item');
    
    processItems.forEach((item, index) => {
        const process = {
            id: index + 1,
            arrival_time: parseInt(item.querySelector('.arrival-time').value) || 0,
            burst_time: parseInt(item.querySelector('.burst-time').value) || 1
        };
        
        const priorityInput = item.querySelector('.priority');
        if (priorityInput) {
            process.priority = parseInt(priorityInput.value) || 1;
        }
        
        processes.push(process);
    });
    
    return processes;
}

// Simulate scheduling
async function simulateScheduling() {
    const algorithm = document.getElementById('algorithm-name').dataset.algorithm;
    const processes = collectProcessData();
    
    if (processes.length === 0) {
        showNotification('Please add at least one process', 'error');
        return;
    }
    
    // Show loading
    const simulateBtn = document.getElementById('simulate');
    const originalText = simulateBtn.innerHTML;
    simulateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Simulating...';
    simulateBtn.disabled = true;
    
    try {
        // Prepare request data
        const requestData = {
            algorithm: algorithm,
            processes: processes
        };
        
        // Add quantum for Round Robin
        if (algorithm === 'rr') {
            const quantum = document.getElementById('quantum').value;
            requestData.quantum = parseInt(quantum) || 2;
        }
        
        // Send request to backend
        const response = await fetch('http://localhost:5000/schedule', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        });
        
        const data = await response.json();
        
        // Update visualization
        updateVisualization(data);
        showNotification('Scheduling completed successfully!', 'success');
        
        // Store for animation
        currentGanttChart = data.gantt_chart;
        currentProcesses = data.processes;
        
        // Animate if checkbox is checked
        if (document.getElementById('animate-checkbox').checked) {
            await animateGanttChart();
        }
        
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error simulating scheduling. Make sure backend is running.', 'error');
        
        // Fallback: Use mock data for demo
        useMockData(algorithm);
    } finally {
        // Reset button
        simulateBtn.innerHTML = originalText;
        simulateBtn.disabled = false;
    }
}

// Update visualization with results
function updateVisualization(data) {
    // Update Gantt chart
    const ganttChart = document.getElementById('gantt-chart');
    if (ganttChart && data.gantt_chart) {
        ganttChart.innerHTML = <img src="${data.gantt_chart}" alt="Gantt Chart">;
    }
    
    // Update metrics
    if (data.metrics) {
        updateMetrics(data.metrics);
    }
    
    // Update process table
    if (data.processes) {
        updateProcessTable(data.processes);
    }
    
    // Show AI recommendations if available
    if (data.ai_metadata) {
        updateAIRecommendations(data.ai_metadata);
    }
}

// Update metrics display
function updateMetrics(metrics) {
    document.getElementById('avg-waiting').textContent = metrics.avg_waiting_time.toFixed(2);
    document.getElementById('avg-turnaround').textContent = metrics.avg_turnaround_time.toFixed(2);
    document.getElementById('avg-response').textContent = metrics.avg_response_time.toFixed(2);
    document.getElementById('cpu-utilization').textContent = ${metrics.cpu_utilization.toFixed(1)}%;
    document.getElementById('throughput').textContent = metrics.throughput.toFixed(3);
}

// Update process table
function updateProcessTable(processes) {
    const tableBody = document.getElementById('process-results');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    processes.forEach(process => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>P${process.id}</td>
            <td>${process.arrival_time}</td>
            <td>${process.burst_time}</td>
            <td>${process.waiting_time || 0}</td>
            <td>${process.turnaround_time || 0}</td>
            <td>${process.response_time || 0}</td>
            <td>${process.priority || '-'}</td>
        `;
        tableBody.appendChild(row);
    });
}

// Animate Gantt chart
async function animateGanttChart() {
    const ganttContainer = document.getElementById('gantt-animation');
    if (!ganttContainer || !currentGanttChart) return;
    
    ganttContainer.innerHTML = '';
    
    // Create timeline
    const maxTime = Math.max(...currentGanttChart.map(g => g.end));
    const scale = 50; // pixels per time unit
    
    // Create timeline axis
    const timeline = document.createElement('div');
    timeline.className = 'timeline-axis';
    timeline.style.width = ${maxTime * scale}px;
    
    for (let i = 0; i <= maxTime; i++) {
        const tick = document.createElement('div');
        tick.className = 'timeline-tick';
        tick.style.left = ${i * scale}px;
        tick.innerHTML = <span>${i}</span>;
        timeline.appendChild(tick);
    }
    
    ganttContainer.appendChild(timeline);
    
    // Create process bars container
    const barsContainer = document.createElement('div');
    barsContainer.className = 'gantt-bars-container';
    barsContainer.style.width = ${maxTime * scale}px;
    ganttContainer.appendChild(barsContainer);
    
    // Animate each segment
    for (let i = 0; i < currentGanttChart.length; i++) {
        const segment = currentGanttChart[i];
        const bar = document.createElement('div');
        bar.className = 'gantt-bar-animated';
        bar.style.left = ${segment.start * scale}px;
        bar.style.width = '0';
        bar.style.backgroundColor = getProcessColor(segment.process);
        bar.innerHTML = <span>P${segment.process}</span>;
        barsContainer.appendChild(bar);
        
        // Animate bar growth
        await new Promise(resolve => {
            setTimeout(() => {
                bar.style.transition = width ${animationSpeed}ms ease-out;
                bar.style.width = ${(segment.end - segment.start) * scale}px;
                setTimeout(resolve, animationSpeed);
            }, i * animationSpeed);
        });
    }
}

// Get color for process
function getProcessColor(pid) {
    const colors = [
        '#4361ee', '#7209b7', '#3a0ca3', 
        '#4cc9f0', '#f72585', '#ff9a00',
        '#00b4d8', '#0077b6', '#ff0058'
    ];
    return colors[(pid - 1) % colors.length];
}

// Reset simulation
function resetSimulation() {
    const ganttChart = document.getElementById('gantt-chart');
    const ganttAnimation = document.getElementById('gantt-animation');
    const processResults = document.getElementById('process-results');
    
    if (ganttChart) ganttChart.innerHTML = '';
    if (ganttAnimation) ganttAnimation.innerHTML = '';
    if (processResults) processResults.innerHTML = '';
    
    // Reset metrics
    const metrics = ['avg-waiting', 'avg-turnaround', 'avg-response', 'cpu-utilization', 'throughput'];
    metrics.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.textContent = '0.00';
    });
    
    showNotification('Simulation reset', 'info');
}

// Show notification
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = notification ${type};
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => notification.classList.add('show'), 10);
    
    // Remove after delay
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Use mock data for demo
function useMockData(algorithm) {
    const mockData = generateMockData(algorithm);
    updateVisualization(mockData);
    showNotification('Using demo data. Start backend for full functionality.', 'warning');
}

function generateMockData(algorithm) {
    const processes = [
        {id: 1, arrival_time: 0, burst_time: 5, waiting_time: 0, turnaround_time: 5, response_time: 0},
        {id: 2, arrival_time: 1, burst_time: 3, waiting_time: 4, turnaround_time: 7, response_time: 4},
        {id: 3, arrival_time: 2, burst_time: 8, waiting_time: 8, turnaround_time: 16, response_time: 8}
    ];
    
    const ganttChart = [
        {process: 1, start: 0, end: 5},
        {process: 2, start: 5, end: 8},
        {process: 3, start: 8, end: 16}
    ];
    
    return {
        processes: processes,
        gantt_chart: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjIwMCI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iIzFhMWExYSIvPjwvc3ZnPg==',
        metrics: {
            avg_waiting_time: 4.0,
            avg_turnaround_time: 9.33,
            avg_response_time: 4.0,
            cpu_utilization: 100,
            throughput: 0.188
        }
    };
}
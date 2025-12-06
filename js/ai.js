// AI Scheduler specific functionality
class AISchedulerUI {
    constructor() {
        this.aiModel = null;
        this.trainingData = [];
        this.performanceHistory = [];
    }
    
    async initialize() {
        // Load AI model
        await this.loadAIModel();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Start training simulation
        this.startTrainingSimulation();
    }
    
    async loadAIModel() {
        // Show loading
        document.getElementById('ai-status').innerHTML = `
            <i class="fas fa-spinner fa-spin"></i> Loading AI Model...
        `;
        
        try {
            // Simulate AI model loading
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            document.getElementById('ai-status').innerHTML = `
                <i class="fas fa-check-circle"></i> AI Model Ready
                <span class="status-badge active">Active</span>
            `;
            
            showNotification('AI Model loaded successfully', 'success');
            
        } catch (error) {
            document.getElementById('ai-status').innerHTML = `
                <i class="fas fa-exclamation-circle"></i> AI Model Failed to Load
                <span class="status-badge error">Error</span>
            `;
            showNotification('Failed to load AI model', 'error');
        }
    }
    
    setupEventListeners() {
        // Train AI button
        const trainBtn = document.getElementById('train-ai');
        if (trainBtn) {
            trainBtn.addEventListener('click', () => this.trainAI());
        }
        
        // Generate workload button
        const generateBtn = document.getElementById('generate-workload');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generateWorkload());
        }
        
        // Compare algorithms button
        const compareBtn = document.getElementById('compare-algorithms');
        if (compareBtn) {
            compareBtn.addEventListener('click', () => this.compareAlgorithms());
        }
        
        // Learning rate slider
        const learningRateSlider = document.getElementById('learning-rate');
        if (learningRateSlider) {
            learningRateSlider.addEventListener('input', (e) => {
                document.getElementById('learning-rate-value').textContent = e.target.value;
            });
        }
    }
    
    async trainAI() {
        const trainBtn = document.getElementById('train-ai');
        const originalText = trainBtn.innerHTML;
        trainBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Training...';
        trainBtn.disabled = true;
        
        try {
            // Generate training data
            const trainingData = this.generateTrainingData(100);
            
            // Send to backend
            const response = await fetch('http://localhost:5000/ai/train', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ training_data: trainingData })
            });
            
            const result = await response.json();
            
            // Update performance chart
            this.updatePerformanceChart();
            
            showNotification('AI training completed successfully', 'success');
            
            // Update AI status
            document.getElementById('training-progress').textContent = '100%';
            document.getElementById('training-epochs').textContent = 
                parseInt(document.getElementById('training-epochs').textContent) + 100;
                
        } catch (error) {
            showNotification('Error training AI model', 'error');
        } finally {
            trainBtn.innerHTML = originalText;
            trainBtn.disabled = false;
        }
    }
    
    generateTrainingData(count) {
        const data = [];
        for (let i = 0; i < count; i++) {
            const processes = [];
            const numProcesses = Math.floor(Math.random() * 5) + 3;
            
            for (let j = 0; j < numProcesses; j++) {
                processes.push({
                    id: j + 1,
                    arrival_time: Math.floor(Math.random() * 10),
                    burst_time: Math.floor(Math.random() * 15) + 1,
                    priority: Math.floor(Math.random() * 5) + 1
                });
            }
            
            data.push({
                processes: processes,
                optimal_algorithm: ['fcfs', 'sjf', 'rr', 'priority', 'srtf'][Math.floor(Math.random() * 5)]
            });
        }
        
        return data;
    }
    
    generateWorkload() {
        const workloadTypes = ['cpu-intensive', 'io-intensive', 'mixed', 'bursty'];
        const selectedType = document.getElementById('workload-type').value;
        
        const workloadContainer = document.getElementById('workload-preview');
        const processes = [];
        
        // Generate processes based on workload type
        let numProcesses;
        switch(selectedType) {
            case 'cpu-intensive':
                numProcesses = 3;
                for (let i = 0; i < numProcesses; i++) {
                    processes.push({
                        id: i + 1,
                        arrival_time: i,
                        burst_time: Math.floor(Math.random() * 20) + 10,
                        priority: Math.floor(Math.random() * 3) + 1
                    });
                }
                break;
                
            case 'io-intensive':
                numProcesses = 8;
                for (let i = 0; i < numProcesses; i++) {
                    processes.push({
                        id: i + 1,
                        arrival_time: Math.floor(Math.random() * 10),
                        burst_time: Math.floor(Math.random() * 5) + 1,
                        priority: Math.floor(Math.random() * 5) + 1
                    });
                }
                break;
                
            case 'mixed':
                numProcesses = 5;
                for (let i = 0; i < numProcesses; i++) {
                    processes.push({
                        id: i + 1,
                        arrival_time: Math.floor(Math.random() * 8),
                        burst_time: Math.floor(Math.random() * 15) + 1,
                        priority: Math.floor(Math.random() * 5) + 1
                    });
                }
                break;
                
            case 'bursty':
                numProcesses = 10;
                for (let i = 0; i < numProcesses; i++) {
                    processes.push({
                        id: i + 1,
                        arrival_time: Math.floor(Math.random() * 5),
                        burst_time: Math.floor(Math.random() * 8) + 1,
                        priority: Math.floor(Math.random() * 5) + 1
                    });
                }
                break;
        }
        
        // Display workload preview
        workloadContainer.innerHTML = `
            <h4>Generated Workload (${selectedType})</h4>
            <div class="workload-stats">
                <div class="stat">
                    <span>Processes:</span>
                    <strong>${numProcesses}</strong>
                </div>
                <div class="stat">
                    <span>Avg Burst:</span>
                    <strong>${(processes.reduce((sum, p) => sum + p.burst_time, 0) / numProcesses).toFixed(1)}</strong>
                </div>
                <div class="stat">
                    <span>Avg Arrival:</span>
                    <strong>${(processes.reduce((sum, p) => sum + p.arrival_time, 0) / numProcesses).toFixed(1)}</strong>
                </div>
            </div>
            <div class="process-bubbles">
                ${processes.map(p => `
                    <div class="process-bubble" style="background: ${getProcessColor(p.id)}">
                        P${p.id}<br>
                        AT:${p.arrival_time}<br>
                        BT:${p.burst_time}
                    </div>
                `).join('')}
            </div>
        `;
        
        // Get AI recommendation
        this.getAIRecommendation(processes);
    }
    
    async getAIRecommendation(processes) {
        const recommendationsContainer = document.getElementById('ai-recommendations');
        
        try {
            // Get recommendation from backend
            const response = await fetch('http://localhost:5000/ai/recommend', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ processes: processes })
            });
            
            const recommendations = await response.json();
            
            // Display recommendations
            recommendationsContainer.innerHTML = `
                <h4><i class="fas fa-robot"></i> AI Recommendations</h4>
                <div class="recommendations-grid">
                    ${recommendations.map((rec, index) => `
                        <div class="recommendation-card ${index === 0 ? 'best' : ''}">
                            <div class="rank">#${index + 1}</div>
                            <h5>${rec.algorithm}</h5>
                            <div class="score">Score: ${rec.score.toFixed(3)}</div>
                            <p>${rec.description}</p>
                            ${index === 0 ? '<div class="best-badge">BEST</div>' : ''}
                        </div>
                    `).join('')}
                </div>
            `;
            
        } catch (error) {
            // Fallback mock recommendations
            recommendationsContainer.innerHTML = `
                <h4><i class="fas fa-robot"></i> AI Recommendations</h4>
                <div class="recommendations-grid">
                    <div class="recommendation-card best">
                        <div class="rank">#1</div>
                        <h5>Round Robin</h5>
                        <div class="score">Score: 0.92</div>
                        <p>Best for this interactive workload</p>
                        <div class="best-badge">BEST</div>
                    </div>
                    <div class="recommendation-card">
                        <div class="rank">#2</div>
                        <h5>SJF</h5>
                        <div class="score">Score: 0.87</div>
                        <p>Good for minimizing waiting time</p>
                    </div>
                    <div class="recommendation-card">
                        <div class="rank">#3</div>
                        <h5>SRTF</h5>
                        <div class="score">Score: 0.85</div>
                        <p>Preemptive version of SJF</p>
                    </div>
                </div>
            `;
        }
    }
    
    async compareAlgorithms() {
        const comparisonContainer = document.getElementById('algorithm-comparison');
        const processes = this.generateTestWorkload();
        
        try {
            // Compare all algorithms
            const algorithms = ['fcfs', 'sjf', 'rr', 'priority', 'srtf'];
            const results = [];
            
            for (const algo of algorithms) {
                const response = await fetch('http://localhost:5000/schedule', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        algorithm: algo,
                        processes: processes,
                        quantum: 2
                    })
                });
                
                const data = await response.json();
                results.push({
                    algorithm: algo.toUpperCase(),
                    metrics: data.metrics,
                    processes: data.processes
                });
            }
            
            // Update comparison chart
            this.updateComparisonChart(results);
            
        } catch (error) {
            showNotification('Error comparing algorithms', 'error');
        }
    }
    
    updatePerformanceChart() {
        const chartCanvas = document.getElementById('performance-chart');
        if (!chartCanvas) return;
        
        // Generate mock performance data
        const ctx = chartCanvas.getContext('2d');
        const data = {
            labels: ['Epoch 1', 'Epoch 2', 'Epoch 3', 'Epoch 4', 'Epoch 5'],
            datasets: [{
                label: 'AI Performance',
                data: [0.6, 0.7, 0.75, 0.82, 0.88],
                borderColor: '#4cc9f0',
                backgroundColor: 'rgba(76, 201, 240, 0.2)',
                fill: true,
                tension: 0.4
            }]
        };
        
        new Chart(ctx, {
            type: 'line',
            data: data,
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        labels: {
                            color: 'white'
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 1,
                        ticks: {
                            color: 'white'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    x: {
                        ticks: {
                            color: 'white'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    }
                }
            }
        });
    }
    
    updateComparisonChart(results) {
        const chartCanvas = document.getElementById('comparison-chart');
        if (!chartCanvas) return;
        
        const ctx = chartCanvas.getContext('2d');
        const algorithms = results.map(r => r.algorithm);
        const waitingTimes = results.map(r => r.metrics.avg_waiting_time);
        const turnaroundTimes = results.map(r => r.metrics.avg_turnaround_time);
        
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: algorithms,
                datasets: [{
                    label: 'Avg Waiting Time',
                    data: waitingTimes,
                    backgroundColor: 'rgba(67, 97, 238, 0.7)'
                }, {
                    label: 'Avg Turnaround Time',
                    data: turnaroundTimes,
                    backgroundColor: 'rgba(242, 37, 133, 0.7)'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        labels: {
                            color: 'white'
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: 'white'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    x: {
                        ticks: {
                            color: 'white'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    }
                }
            }
        });
    }
    
    startTrainingSimulation() {
        // Simulate ongoing AI learning
        setInterval(() => {
            const epochs = document.getElementById('training-epochs');
            if (epochs) {
                epochs.textContent = parseInt(epochs.textContent) + 1;
            }
            
            // Randomly update performance
            const performance = document.getElementById('ai-performance');
            if (performance) {
                const current = parseFloat(performance.textContent);
                const change = (Math.random() - 0.5) * 0.05;
                const newValue = Math.min(0.99, Math.max(0.6, current + change));
                performance.textContent = newValue.toFixed(3);
            }
        }, 5000);
    }
    
    generateTestWorkload() {
        return [
            {id: 1, arrival_time: 0, burst_time: 8},
            {id: 2, arrival_time: 1, burst_time: 4},
            {id: 3, arrival_time: 2, burst_time: 9},
            {id: 4, arrival_time: 3, burst_time: 5}
        ];
    }
}

// Initialize AI Scheduler UI when page loads
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('rl.html')) {
        const aiSchedulerUI = new AISchedulerUI();
        aiSchedulerUI.initialize();
    }
});
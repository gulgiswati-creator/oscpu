from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches
import numpy as np
import io
import base64
from scheduling_algorithms import *
from ai_scheduler import ReinforcementScheduler
import json

app = Flask(_name_)
CORS(app)

# Store AI model instance
ai_scheduler = ReinforcementScheduler()

@app.route('/')
def home():
    return jsonify({"message": "CPU Scheduling Visualizer API"})

@app.route('/schedule', methods=['POST'])
def schedule_processes():
    data = request.json
    algorithm = data['algorithm']
    processes = data['processes']
    quantum = data.get('quantum', 2) if algorithm == 'rr' else None
    
    result = None
    
    if algorithm == 'fcfs':
        result = fcfs_scheduling(processes)
    elif algorithm == 'sjf':
        result = sjf_scheduling(processes)
    elif algorithm == 'rr':
        result = round_robin_scheduling(processes, quantum)
    elif algorithm == 'priority':
        result = priority_scheduling(processes)
    elif algorithm == 'srtf':
        result = srtf_scheduling(processes)
    elif algorithm == 'rl':
        result = ai_scheduler.schedule(processes)
    
    # Generate visualization
    img_data = generate_gantt_chart(result)
    
    return jsonify({
        "result": result,
        "gantt_chart": img_data,
        "metrics": calculate_metrics(result)
    })

@app.route('/ai/train', methods=['POST'])
def train_ai():
    data = request.json
    training_data = data['training_data']
    ai_scheduler.train(training_data)
    return jsonify({"message": "AI model trained successfully"})

def generate_gantt_chart(result):
    fig, ax = plt.subplots(figsize=(12, 6))
    
    processes = result['processes']
    gantt = result['gantt_chart']
    
    colors = plt.cm.Set3(np.linspace(0, 1, len(processes)))
    color_map = {p['id']: colors[i] for i, p in enumerate(processes)}
    
    # Draw Gantt chart
    y_pos = 0
    for segment in gantt:
        pid = segment['process']
        start = segment['start']
        end = segment['end']
        
        ax.add_patch(patches.Rectangle(
            (start, y_pos), end-start, 0.8,
            facecolor=color_map.get(pid, 'gray'),
            edgecolor='black',
            linewidth=2
        ))
        
        # Add process label
        ax.text((start+end)/2, y_pos+0.4, f"P{pid}", 
                ha='center', va='center', fontsize=12, fontweight='bold')
        
        # Add time labels
        ax.text(start, y_pos-0.2, str(start), ha='center', fontsize=10)
        ax.text(end, y_pos-0.2, str(end), ha='center', fontsize=10)
    
    ax.set_xlabel('Time Units', fontsize=14, fontweight='bold')
    ax.set_ylabel('Processes', fontsize=14, fontweight='bold')
    ax.set_title('CPU Scheduling Gantt Chart', fontsize=16, fontweight='bold')
    ax.set_yticks([])
    ax.grid(True, alpha=0.3)
    
    # Create legend
    legend_patches = [patches.Patch(color=color_map[pid], label=f'P{pid}') 
                     for pid in color_map]
    ax.legend(handles=legend_patches, loc='upper right')
    
    # Save to buffer
    buf = io.BytesIO()
    plt.savefig(buf, format='png', dpi=150, bbox_inches='tight')
    plt.close(fig)
    buf.seek(0)
    
    # Convert to base64
    img_str = base64.b64encode(buf.read()).decode('utf-8')
    return f"data:image/png;base64,{img_str}"

def calculate_metrics(result):
    processes = result['processes']
    metrics = {
        'avg_waiting_time': np.mean([p['waiting_time'] for p in processes]),
        'avg_turnaround_time': np.mean([p['turnaround_time'] for p in processes]),
        'avg_response_time': np.mean([p.get('response_time', 0) for p in processes]),
        'cpu_utilization': result.get('cpu_utilization', 0),
        'throughput': result.get('throughput', 0)
    }
    return metrics

if _name_ == '_main_':
    app.run(debug=True, port=5000)
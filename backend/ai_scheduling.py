import numpy as np
from collections import deque

def fcfs_scheduling(processes):
    processes = sorted(processes, key=lambda x: x['arrival_time'])
    current_time = 0
    gantt_chart = []
    
    for p in processes:
        if current_time < p['arrival_time']:
            current_time = p['arrival_time']
        
        start_time = current_time
        end_time = start_time + p['burst_time']
        
        gantt_chart.append({
            'process': p['id'],
            'start': start_time,
            'end': end_time
        })
        
        p['waiting_time'] = start_time - p['arrival_time']
        p['turnaround_time'] = end_time - p['arrival_time']
        p['response_time'] = start_time - p['arrival_time']
        
        current_time = end_time
    
    total_time = max([p['end'] for p in gantt_chart])
    cpu_utilization = sum(p['burst_time'] for p in processes) / total_time * 100
    
    return {
        'processes': processes,
        'gantt_chart': gantt_chart,
        'cpu_utilization': cpu_utilization,
        'throughput': len(processes) / total_time
    }

def sjf_scheduling(processes):
    processes = sorted(processes, key=lambda x: x['arrival_time'])
    current_time = 0
    completed = 0
    n = len(processes)
    gantt_chart = []
    
    remaining_time = [p['burst_time'] for p in processes]
    is_completed = [False] * n
    
    while completed != n:
        idx = -1
        min_burst = float('inf')
        
        for i in range(n):
            if (processes[i]['arrival_time'] <= current_time and 
                not is_completed[i] and 
                remaining_time[i] < min_burst):
                min_burst = remaining_time[i]
                idx = i
        
        if idx == -1:
            current_time += 1
            continue
        
        start_time = current_time
        end_time = start_time + remaining_time[idx]
        
        gantt_chart.append({
            'process': processes[idx]['id'],
            'start': start_time,
            'end': end_time
        })
        
        processes[idx]['waiting_time'] = start_time - processes[idx]['arrival_time']
        processes[idx]['turnaround_time'] = end_time - processes[idx]['arrival_time']
        processes[idx]['response_time'] = start_time - processes[idx]['arrival_time']
        
        current_time = end_time
        is_completed[idx] = True
        completed += 1
    
    return {
        'processes': processes,
        'gantt_chart': gantt_chart
    }

def round_robin_scheduling(processes, quantum):
    processes = sorted(processes, key=lambda x: x['arrival_time'])
    n = len(processes)
    remaining_time = [p['burst_time'] for p in processes]
    current_time = 0
    queue = deque()
    completed = 0
    gantt_chart = []
    response_times = [-1] * n
    first_response = [-1] * n
    
    # Initialize queue with processes that have arrived
    for i in range(n):
        if processes[i]['arrival_time'] <= current_time:
            queue.append(i)
    
    while completed < n:
        if not queue:
            current_time += 1
            for i in range(n):
                if (processes[i]['arrival_time'] <= current_time and 
                    remaining_time[i] > 0 and i not in queue):
                    queue.append(i)
            continue
        
        idx = queue.popleft()
        
        # Record first response time
        if first_response[idx] == -1:
            first_response[idx] = current_time
        
        exec_time = min(quantum, remaining_time[idx])
        start_time = current_time
        end_time = start_time + exec_time
        
        gantt_chart.append({
            'process': processes[idx]['id'],
            'start': start_time,
            'end': end_time
        })
        
        remaining_time[idx] -= exec_time
        current_time = end_time
        
        # Add newly arrived processes to queue
        for i in range(n):
            if (processes[i]['arrival_time'] <= current_time and 
                remaining_time[i] > 0 and i not in queue and i != idx):
                queue.append(i)
        
        # If process not finished, add back to queue
        if remaining_time[idx] > 0:
            queue.append(idx)
        else:
            completed += 1
            processes[idx]['turnaround_time'] = current_time - processes[idx]['arrival_time']
            processes[idx]['waiting_time'] = processes[idx]['turnaround_time'] - processes[idx]['burst_time']
            processes[idx]['response_time'] = first_response[idx] - processes[idx]['arrival_time']
    
    return {
        'processes': processes,
        'gantt_chart': gantt_chart
    }

def priority_scheduling(processes):
    # Lower number means higher priority
    processes = sorted(processes, key=lambda x: (x['arrival_time'], x['priority']))
    return fcfs_scheduling(processes)  # Simplified for demo

def srtf_scheduling(processes):
    # Similar to SJF but preemptive
    processes = sorted(processes, key=lambda x: x['arrival_time'])
    n = len(processes)
    remaining_time = [p['burst_time'] for p in processes]
    current_time = 0
    completed = 0
    gantt_chart = []
    last_process = -1
    
    while completed < n:
        idx = -1
        min_remaining = float('inf')
        
        for i in range(n):
            if (processes[i]['arrival_time'] <= current_time and 
                remaining_time[i] > 0 and 
                remaining_time[i] < min_remaining):
                min_remaining = remaining_time[i]
                idx = i
        
        if idx == -1:
            current_time += 1
            continue
        
        if last_process != idx:
            if last_process != -1 and remaining_time[last_process] > 0:
                gantt_chart[-1]['end'] = current_time
            
            gantt_chart.append({
                'process': processes[idx]['id'],
                'start': current_time,
                'end': current_time + 1
            })
            last_process = idx
        
        remaining_time[idx] -= 1
        current_time += 1
        
        if remaining_time[idx] == 0:
            completed += 1
            processes[idx]['turnaround_time'] = current_time - processes[idx]['arrival_time']
            processes[idx]['waiting_time'] = processes[idx]['turnaround_time'] - processes[idx]['burst_time']
            processes[idx]['response_time'] = next(g['start'] for g in gantt_chart if g['process'] == processes[idx]['id'])
    
    return {
        'processes': processes,
        'gantt_chart': gantt_chart
    }
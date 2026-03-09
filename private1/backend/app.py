"""
Daily Habit & Mood Tracker Backend
Flask server with SQLite database
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime, timedelta
import json
import os
from pathlib import Path

app = Flask(__name__)
CORS(app)

# Data storage directory
DATA_DIR = Path(__file__).parent / 'data'
DATA_DIR.mkdir(exist_ok=True)
USERS_FILE = DATA_DIR / 'users.json'
TRACKER_FILE = DATA_DIR / 'tracker.json'
HABITS_FILE = DATA_DIR / 'habits.json'

# Initialize JSON files
def init_data_files():
    if not USERS_FILE.exists():
        with open(USERS_FILE, 'w') as f:
            json.dump({}, f)
    if not TRACKER_FILE.exists():
        with open(TRACKER_FILE, 'w') as f:
            json.dump({}, f)
    if not HABITS_FILE.exists():
        with open(HABITS_FILE, 'w') as f:
            json.dump({}, f)

def read_users():
    with open(USERS_FILE, 'r') as f:
        return json.load(f)

def write_users(data):
    with open(USERS_FILE, 'w') as f:
        json.dump(data, f, indent=2)

def read_tracker():
    with open(TRACKER_FILE, 'r') as f:
        return json.load(f)

def write_tracker(data):
    with open(TRACKER_FILE, 'w') as f:
        json.dump(data, f, indent=2)

def read_habits():
    with open(HABITS_FILE, 'r') as f:
        return json.load(f)

def write_habits(data):
    with open(HABITS_FILE, 'w') as f:
        json.dump(data, f, indent=2)

# ==================== AUTH ENDPOINTS ====================
@app.route('/api/auth/signup', methods=['POST'])
def signup():
    """Register a new user"""
    data = request.json
    users = read_users()
    
    if data['email'] in users:
        return jsonify({'error': 'Email already exists'}), 400
    
    user_id = str(len(users) + 1).zfill(6)
    users[data['email']] = {
        'id': user_id,
        'name': data['name'],
        'email': data['email'],
        'password': data['password']  # In production, use proper hashing
    }
    
    write_users(users)
    return jsonify({'success': True, 'message': 'User created'}), 201

@app.route('/api/auth/login', methods=['POST'])
def login():
    """Login user"""
    data = request.json
    users = read_users()
    
    if data['email'] not in users:
        return jsonify({'error': 'Invalid credentials'}), 401
    
    user = users[data['email']]
    if user['password'] != data['password']:
        return jsonify({'error': 'Login failed'}), 401
    
    return jsonify({
        'success': True,
        'user': {
            'id': user['id'],
            'name': user['name'],
            'email': user['email']
        },
        'token': f"token_{user['id']}"
    }), 200

# ==================== TRACKER ENDPOINTS ====================
@app.route('/api/tracker/saveDay', methods=['POST'])
def save_day():
    """Save daily tracker data"""
    data = request.json
    user_id = data.get('user_id')
    date_key = data.get('date_key')
    day_data = data.get('data')
    
    tracker = read_tracker()
    if user_id not in tracker:
        tracker[user_id] = {}
    
    tracker[user_id][date_key] = day_data
    write_tracker(tracker)
    
    return jsonify({'success': True, 'message': 'Data saved'}), 200

@app.route('/api/tracker/getDay', methods=['GET'])
def get_day():
    """Get daily tracker data"""
    user_id = request.args.get('user_id')
    date_key = request.args.get('date_key')
    
    tracker = read_tracker()
    if user_id in tracker and date_key in tracker[user_id]:
        return jsonify(tracker[user_id][date_key]), 200
    
    return jsonify({
        'steps': 0,
        'water': 0,
        'calories': 0,
        'sleep': 0,
        'mood': None,
        'notes': ''
    }), 200

@app.route('/api/tracker/getRange', methods=['GET'])
def get_range():
    """Get tracker data for a date range"""
    user_id = request.args.get('user_id')
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    
    tracker = read_tracker()
    result = {}
    
    if user_id in tracker:
        for date_key, data in tracker[user_id].items():
            if start_date <= date_key <= end_date:
                result[date_key] = data
    
    return jsonify(result), 200

@app.route('/api/tracker/stats', methods=['GET'])
def get_stats():
    """Get statistics for a date range"""
    user_id = request.args.get('user_id')
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    
    tracker = read_tracker()
    stats = {
        'avg_steps': 0,
        'avg_water': 0,
        'avg_calories': 0,
        'avg_sleep': 0,
        'mood_counts': {
            'excellent': 0,
            'good': 0,
            'neutral': 0,
            'bad': 0,
            'terrible': 0
        }
    }
    
    if user_id not in tracker:
        return jsonify(stats), 200
    
    count = 0
    for date_key, data in tracker[user_id].items():
        if start_date <= date_key <= end_date:
            stats['avg_steps'] += data.get('steps', 0)
            stats['avg_water'] += data.get('water', 0)
            stats['avg_calories'] += data.get('calories', 0)
            stats['avg_sleep'] += data.get('sleep', 0)
            
            mood = data.get('mood')
            if mood and mood in stats['mood_counts']:
                stats['mood_counts'][mood] += 1
            
            count += 1
    
    if count > 0:
        stats['avg_steps'] = round(stats['avg_steps'] / count)
        stats['avg_water'] = round(stats['avg_water'] / count, 2)
        stats['avg_calories'] = round(stats['avg_calories'] / count)
        stats['avg_sleep'] = round(stats['avg_sleep'] / count, 2)
    
    return jsonify(stats), 200

# ==================== HABITS ENDPOINTS ====================
@app.route('/api/habits/getAll', methods=['GET'])
def get_all_habits():
    """Get all habits for a user"""
    user_id = request.args.get('user_id')
    habits = read_habits()
    
    if user_id in habits:
        return jsonify(habits[user_id]), 200
    
    return jsonify([]), 200

@app.route('/api/habits/save', methods=['POST'])
def save_habits():
    """Save user's habits"""
    data = request.json
    user_id = data.get('user_id')
    habits_list = data.get('habits')
    
    habits = read_habits()
    habits[user_id] = habits_list
    write_habits(habits)
    
    return jsonify({'success': True, 'message': 'Habits saved'}), 200

@app.route('/api/habits/getHabitTracking', methods=['GET'])
def get_habit_tracking():
    """Get habit completion tracking for a date"""
    user_id = request.args.get('user_id')
    date_key = request.args.get('date_key')
    
    # This would be stored in tracker data
    tracker = read_tracker()
    if user_id in tracker and date_key in tracker[user_id]:
        habit_tracking = tracker[user_id][date_key].get('habit_tracking', {})
        return jsonify(habit_tracking), 200
    
    return jsonify({}), 200

@app.route('/api/habits/saveTracking', methods=['POST'])
def save_habit_tracking():
    """Save habit completion tracking"""
    data = request.json
    user_id = data.get('user_id')
    date_key = data.get('date_key')
    habit_tracking = data.get('habit_tracking')
    
    tracker = read_tracker()
    if user_id not in tracker:
        tracker[user_id] = {}
    if date_key not in tracker[user_id]:
        tracker[user_id][date_key] = {}
    
    tracker[user_id][date_key]['habit_tracking'] = habit_tracking
    write_tracker(tracker)
    
    return jsonify({'success': True, 'message': 'Habit tracking saved'}), 200

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok'}), 200

if __name__ == '__main__':
    init_data_files()
    app.run(debug=True, port=5000)

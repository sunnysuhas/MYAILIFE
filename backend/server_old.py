from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List
import uuid
from datetime import datetime, timedelta
from models import (
    Task, TaskCreate, Activity, ActivityCreate, 
    Attendance, AttendanceCreate, Timetable, TimetableCreate,
    MorningBriefing, NightReview, TaskStatus, SubTask
)
from ai_agents import AIAgents

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Initialize AI agents
ai_agents = AIAgents()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============= TASK ENDPOINTS =============

@api_router.post("/tasks", response_model=Task)
async def create_task(task_input: TaskCreate):
    \"\"\"Create a new task and decompose it into subtasks using AI\"\"\"
    task_id = str(uuid.uuid4())
    
    task_dict = task_input.model_dump()
    task_dict['task_id'] = task_id
    task_dict['user_id'] = 'default_user'
    task_dict['status'] = TaskStatus.PENDING
    task_dict['subtasks'] = []
    task_dict['created_at'] = datetime.utcnow()
    task_dict['updated_at'] = datetime.utcnow()
    
    # Use AI to decompose task
    try:
        subtasks_data = await ai_agents.decompose_task(task_dict)
        subtasks = [SubTask(**st) for st in subtasks_data]
        task_dict['subtasks'] = [st.model_dump() for st in subtasks]
    except Exception as e:
        logger.error(f"Error decomposing task: {e}")
        # Fallback subtask
        task_dict['subtasks'] = [{
            'id': f'{task_id}_subtask_1',
            'title': task_input.title,
            'duration_mins': task_input.est_minutes,
            'completed': False
        }]
    
    task_obj = Task(**task_dict)
    await db.tasks.insert_one(task_obj.model_dump())
    
    return task_obj

@api_router.get("/tasks", response_model=List[Task])
async def get_tasks(status: str = None):
    \"\"\"Get all tasks, optionally filtered by status\"\"\"
    query = {'user_id': 'default_user'}
    if status:
        query['status'] = status
    
    tasks = await db.tasks.find(query).sort('deadline', 1).to_list(1000)
    return [Task(**task) for task in tasks]

@api_router.get("/tasks/{task_id}", response_model=Task)
async def get_task(task_id: str):
    \"\"\"Get a specific task\"\"\"
    task = await db.tasks.find_one({'task_id': task_id})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return Task(**task)

@api_router.patch("/tasks/{task_id}")
async def update_task(task_id: str, updates: dict):
    \"\"\"Update a task\"\"\"
    updates['updated_at'] = datetime.utcnow()
    result = await db.tasks.update_one(
        {'task_id': task_id},
        {'$set': updates}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    
    updated_task = await db.tasks.find_one({'task_id': task_id})
    return Task(**updated_task)

@api_router.delete("/tasks/{task_id}")
async def delete_task(task_id: str):
    \"\"\"Delete a task\"\"\"
    result = await db.tasks.delete_one({'task_id': task_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully"}

# ============= ACTIVITY ENDPOINTS =============

@api_router.post("/activities", response_model=Activity)
async def create_activity(activity_input: ActivityCreate):
    \"\"\"Log a new activity\"\"\"
    entry_id = str(uuid.uuid4())
    
    activity_dict = activity_input.model_dump()
    activity_dict['entry_id'] = entry_id
    activity_dict['user_id'] = 'default_user'
    activity_dict['timestamp'] = datetime.utcnow()
    
    # Use AI to enhance activity data
    try:
        ai_analysis = await ai_agents.analyze_activity(
            activity_dict['summary'],
            activity_dict['type']
        )
        activity_dict['summary'] = ai_analysis.get('summary', activity_dict['summary'])
        activity_dict['tags'] = ai_analysis.get('tags', activity_dict['tags'])
        if ai_analysis.get('place_name'):
            activity_dict['place_name'] = ai_analysis['place_name']
    except Exception as e:
        logger.error(f"Error analyzing activity: {e}")
    
    activity_obj = Activity(**activity_dict)
    await db.activities.insert_one(activity_obj.model_dump())
    
    return activity_obj

@api_router.get("/activities", response_model=List[Activity])
async def get_activities(date: str = None, limit: int = 50):
    \"\"\"Get activities, optionally filtered by date\"\"\"
    query = {'user_id': 'default_user'}
    
    if date:
        # Get activities for specific date
        start = datetime.fromisoformat(date.replace('Z', '+00:00'))
        end = start + timedelta(days=1)
        query['timestamp'] = {'$gte': start, '$lt': end}
    
    activities = await db.activities.find(query).sort('timestamp', -1).limit(limit).to_list(limit)
    return [Activity(**activity) for activity in activities]

# ============= ATTENDANCE ENDPOINTS =============

@api_router.post("/attendance", response_model=Attendance)
async def mark_attendance(attendance_input: AttendanceCreate):
    \"\"\"Mark attendance for a class period\"\"\"
    attendance_id = str(uuid.uuid4())
    
    attendance_dict = attendance_input.model_dump()
    attendance_dict['attendance_id'] = attendance_id
    attendance_dict['user_id'] = 'default_user'
    attendance_dict['timestamp'] = datetime.utcnow()
    
    # Check if already marked
    existing = await db.attendance.find_one({
        'user_id': 'default_user',
        'subject_id': attendance_input.subject_id,
        'date': attendance_input.date,
        'period': attendance_input.period
    })
    
    if existing:
        # Update existing
        await db.attendance.update_one(
            {'attendance_id': existing['attendance_id']},
            {'$set': attendance_dict}
        )
        attendance_dict['attendance_id'] = existing['attendance_id']
    else:
        # Create new
        await db.attendance.insert_one(attendance_dict)
    
    return Attendance(**attendance_dict)

@api_router.get("/attendance", response_model=List[Attendance])
async def get_attendance(subject_id: str = None, start_date: str = None, end_date: str = None):
    \"\"\"Get attendance records\"\"\"
    query = {'user_id': 'default_user'}
    
    if subject_id:
        query['subject_id'] = subject_id
    
    if start_date and end_date:
        query['date'] = {'$gte': start_date, '$lte': end_date}
    
    attendance = await db.attendance.find(query).sort('date', -1).to_list(1000)
    return [Attendance(**att) for att in attendance]

@api_router.get("/attendance/stats")
async def get_attendance_stats(subject_id: str = None):
    \"\"\"Get attendance statistics\"\"\"
    query = {'user_id': 'default_user'}
    if subject_id:
        query['subject_id'] = subject_id
    
    all_records = await db.attendance.find(query).to_list(1000)
    
    if not all_records:
        return {
            'total_classes': 0,
            'present': 0,
            'absent': 0,
            'late': 0,
            'percentage': 0
        }
    
    total = len(all_records)
    present = sum(1 for r in all_records if r['status'] == 'present')
    absent = sum(1 for r in all_records if r['status'] == 'absent')
    late = sum(1 for r in all_records if r['status'] == 'late')
    percentage = round((present + late) / total * 100, 2) if total > 0 else 0
    
    return {
        'total_classes': total,
        'present': present,
        'absent': absent,
        'late': late,
        'percentage': percentage
    }

# ============= TIMETABLE ENDPOINTS =============

@api_router.post("/timetable", response_model=Timetable)
async def create_timetable(timetable_input: TimetableCreate):
    \"\"\"Create or update timetable\"\"\"
    # Delete existing timetable
    await db.timetable.delete_many({'user_id': 'default_user'})
    
    timetable_id = str(uuid.uuid4())
    timetable_dict = timetable_input.model_dump()
    timetable_dict['timetable_id'] = timetable_id
    timetable_dict['user_id'] = 'default_user'
    timetable_dict['created_at'] = datetime.utcnow()
    
    timetable_obj = Timetable(**timetable_dict)
    await db.timetable.insert_one(timetable_obj.model_dump())
    
    return timetable_obj

@api_router.get("/timetable", response_model=Timetable)
async def get_timetable():
    \"\"\"Get user's timetable\"\"\"
    timetable = await db.timetable.find_one({'user_id': 'default_user'})
    if not timetable:
        # Return empty timetable
        return Timetable(
            timetable_id='empty',
            user_id='default_user',
            periods=[],
            created_at=datetime.utcnow()
        )
    return Timetable(**timetable)

@api_router.get("/timetable/today")
async def get_today_timetable():
    \"\"\"Get today's classes from timetable\"\"\"
    timetable = await db.timetable.find_one({'user_id': 'default_user'})
    if not timetable:
        return []
    
    today = datetime.now().weekday()  # 0=Monday
    today_classes = [p for p in timetable['periods'] if p['day_of_week'] == today]
    
    return today_classes

# ============= AI AGENT ENDPOINTS =============

@api_router.get("/briefing/morning", response_model=MorningBriefing)
async def get_morning_briefing():
    \"\"\"Generate morning briefing\"\"\"
    today = datetime.now()
    date_str = today.strftime('%Y-%m-%d')
    
    # Get today's tasks
    tasks = await db.tasks.find({
        'user_id': 'default_user',
        'deadline': {
            '$gte': today.replace(hour=0, minute=0, second=0),
            '$lt': today.replace(hour=23, minute=59, second=59)
        }
    }).to_list(100)
    
    # Get recent activities
    activities = await db.activities.find({
        'user_id': 'default_user'
    }).sort('timestamp', -1).limit(10).to_list(10)
    
    # Get today's timetable
    timetable = await db.timetable.find_one({'user_id': 'default_user'})
    today_classes = []
    if timetable:
        today_weekday = today.weekday()
        today_classes = [p for p in timetable['periods'] if p['day_of_week'] == today_weekday]
    
    # Generate briefing using AI
    briefing_data = await ai_agents.generate_morning_briefing(
        date_str,
        [t for t in tasks],
        [a for a in activities],
        today_classes
    )
    
    return MorningBriefing(**briefing_data)

@api_router.get("/review/night", response_model=NightReview)
async def get_night_review():
    \"\"\"Generate night review\"\"\"
    today = datetime.now()
    date_str = today.strftime('%Y-%m-%d')
    
    # Get today's tasks
    tasks = await db.tasks.find({
        'user_id': 'default_user',
        'deadline': {
            '$gte': today.replace(hour=0, minute=0, second=0),
            '$lt': today.replace(hour=23, minute=59, second=59)
        }
    }).to_list(100)
    
    # Get today's activities
    start_of_day = today.replace(hour=0, minute=0, second=0)
    activities = await db.activities.find({
        'user_id': 'default_user',
        'timestamp': {'$gte': start_of_day}
    }).to_list(100)
    
    # Generate review using AI
    review_data = await ai_agents.generate_night_review(
        date_str,
        [t for t in tasks],
        [a for a in activities]
    )
    
    return NightReview(**review_data)

# ============= HEALTH CHECK =============

@api_router.get("/")
async def root():
    return {
        "message": "MyAI Life API",
        "version": "1.0.0",
        "status": "running"
    }

@api_router.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat()
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

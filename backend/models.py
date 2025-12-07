from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

class TaskPriority(str, Enum):
    LOW = "low"
    NORMAL = "normal"
    HIGH = "high"

class TaskStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"

class AttendanceStatus(str, Enum):
    PRESENT = "present"
    ABSENT = "absent"
    LATE = "late"

class ActivityType(str, Enum):
    LOCATION = "location"
    MEET = "meet"
    NOTE = "note"
    CALL = "call"
    TASK_UPDATE = "task_update"

# Task Models
class SubTask(BaseModel):
    id: str
    title: str
    duration_mins: int
    completed: bool = False

class Task(BaseModel):
    task_id: str
    user_id: str = "default_user"
    title: str
    description: Optional[str] = None
    deadline: datetime
    est_minutes: int
    priority: TaskPriority = TaskPriority.NORMAL
    status: TaskStatus = TaskStatus.PENDING
    subtasks: List[SubTask] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    deadline: datetime
    est_minutes: int
    priority: TaskPriority = TaskPriority.NORMAL

# Activity Models
class Activity(BaseModel):
    entry_id: str
    user_id: str = "default_user"
    type: ActivityType
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    summary: str
    meta: Dict[str, Any] = {}
    place_name: Optional[str] = None
    tags: List[str] = []

class ActivityCreate(BaseModel):
    type: ActivityType
    summary: str
    meta: Dict[str, Any] = {}
    place_name: Optional[str] = None
    tags: List[str] = []

# Attendance Models
class ClassPeriod(BaseModel):
    subject_id: str
    subject_name: str
    period: str
    day_of_week: int  # 0=Monday, 6=Sunday
    start_time: str  # HH:MM format
    end_time: str
    location: Optional[Dict[str, float]] = None  # {"lat": ..., "lng": ...}

class Attendance(BaseModel):
    attendance_id: str
    user_id: str = "default_user"
    subject_id: str
    subject_name: str
    period: str
    date: str  # YYYY-MM-DD
    status: AttendanceStatus
    method: str  # "auto" or "manual"
    confidence: float = 1.0
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class AttendanceCreate(BaseModel):
    subject_id: str
    subject_name: str
    period: str
    date: str
    status: AttendanceStatus
    method: str = "manual"
    location: Optional[Dict[str, float]] = None

# Timetable Model
class Timetable(BaseModel):
    timetable_id: str
    user_id: str = "default_user"
    periods: List[ClassPeriod]
    created_at: datetime = Field(default_factory=datetime.utcnow)

class TimetableCreate(BaseModel):
    periods: List[ClassPeriod]

# AI Response Models
class BriefingTimeline(BaseModel):
    time: str
    title: str
    location: Optional[str] = None
    duration_mins: int

class TopTask(BaseModel):
    task_id: str
    title: str
    duration_mins: int
    start_time: str
    steps: List[str]

class MorningBriefing(BaseModel):
    date: str
    summary: str
    timeline: List[BriefingTimeline]
    top_tasks: List[TopTask]
    risk_flags: List[str]
    confirm_questions: List[str]

class NightReview(BaseModel):
    date: str
    completed: List[str]
    pending: List[Dict[str, Any]]
    tomorrow_plan: List[Dict[str, str]]
    questions: List[str]
    productivity_score: int  # 0-100

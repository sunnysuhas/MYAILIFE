from emergentintegrations.llm.chat import LlmChat, UserMessage
import json
from datetime import datetime, timedelta
from typing import List, Dict, Any
import os
import logging
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

class AIAgents:
    def __init__(self):
        self.api_key = os.getenv("EMERGENT_LLM_KEY")
        self.model_provider = "openai"
        self.model_name = "gpt-4o-mini"
    
    def _create_chat(self, system_message: str, session_id: str) -> LlmChat:
        """Create a new chat instance with system message"""
        chat = LlmChat(
            api_key=self.api_key,
            session_id=session_id,
            system_message=system_message
        )
        chat.with_model(self.model_provider, self.model_name)
        return chat
    
    async def generate_morning_briefing(self, date: str, tasks: List[Dict], activities: List[Dict], timetable: List[Dict]) -> Dict[str, Any]:
        """Generate morning briefing for the user"""
        system_message = """
You are MyAI Life - a personal AI assistant for students.
Generate a morning briefing in JSON format.
Required fields: date (string), summary (string), timeline (array), top_tasks (array), risk_flags (array), confirm_questions (array).
Keep summary under 5 lines. Timezone: Asia/Kolkata.
Output ONLY valid JSON, no markdown formatting.
"""
        
        user_prompt = f"""
Date: {date}
Today's Tasks: {json.dumps(tasks)}
Recent Activities: {json.dumps(activities[-5:] if activities else [])}
Today's Timetable: {json.dumps(timetable)}

Generate morning briefing JSON with all required fields.
"""
        
        chat = self._create_chat(system_message, f"morning_briefing_{date}")
        message = UserMessage(text=user_prompt)
        
        try:
            response = await chat.send_message(message)
            
            # Clean response if it has markdown formatting
            cleaned = response.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            if cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()
            
            result = json.loads(cleaned)
            # Ensure date field is present
            if 'date' not in result:
                result['date'] = date
            return result
        except Exception as e:
            logger.error(f"Error generating briefing: {e}")
            # Fallback response
            return {
                "date": date,
                "summary": "Good morning! You have " + str(len(tasks)) + " tasks scheduled for today.",
                "timeline": [],
                "top_tasks": [],
                "risk_flags": [],
                "confirm_questions": []
            }
    
    async def decompose_task(self, task: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Break down a task into subtasks"""
        system_message = """
You are a task planning assistant.
Break down tasks into manageable subtasks (max 120 minutes each).
Output JSON array of subtasks with: id, title, duration_mins.
Output ONLY valid JSON array, no markdown.
"""
        
        user_prompt = f"""
Task: {task['title']}
Description: {task.get('description', 'N/A')}
Total estimated time: {task['est_minutes']} minutes
Deadline: {task['deadline']}

Break this into subtasks.
"""
        
        chat = self._create_chat(system_message, f"task_decompose_{task.get('task_id', 'temp')}")
        message = UserMessage(text=user_prompt)
        response = await chat.send_message(message)
        
        try:
            cleaned = response.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            if cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()
            
            subtasks = json.loads(cleaned)
            return subtasks if isinstance(subtasks, list) else []
        except json.JSONDecodeError:
            # Fallback: create simple subtasks
            return [{
                "id": f"subtask_1",
                "title": task['title'],
                "duration_mins": task['est_minutes'],
                "completed": False
            }]
    
    async def generate_night_review(self, date: str, tasks: List[Dict], activities: List[Dict]) -> Dict[str, Any]:
        """Generate night review"""
        system_message = """
You are MyAI Life - analyzing the user's day.
Generate a night review in JSON format.
Include: date, completed (task_ids), pending (objects with task_id and remaining_mins), tomorrow_plan (array of {time, action}), questions, and productivity_score (0-100).
Output ONLY valid JSON, no markdown.
"""
        
        user_prompt = f"""
Date: {date}
Today's Tasks: {json.dumps(tasks)}
Today's Activities: {json.dumps(activities)}

Generate night review JSON.
"""
        
        chat = self._create_chat(system_message, f"night_review_{date}")
        message = UserMessage(text=user_prompt)
        response = await chat.send_message(message)
        
        try:
            cleaned = response.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            if cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()
            
            return json.loads(cleaned)
        except json.JSONDecodeError:
            completed_tasks = [t['task_id'] for t in tasks if t.get('status') == 'completed']
            pending_tasks = [{'task_id': t['task_id'], 'remaining_mins': t['est_minutes']} 
                           for t in tasks if t.get('status') != 'completed']
            
            return {
                "date": date,
                "completed": completed_tasks,
                "pending": pending_tasks,
                "tomorrow_plan": [],
                "questions": [],
                "productivity_score": 70
            }
    
    async def analyze_activity(self, activity_text: str, activity_type: str) -> Dict[str, Any]:
        """Analyze an activity and extract useful information"""
        system_message = """
You are analyzing user activities.
Extract: summary, suggested tags, place_name (if location), and any action items.
Output JSON with: summary, tags (array), place_name (string or null), actions (array of {title, deadline}).
Output ONLY valid JSON, no markdown.
"""
        
        user_prompt = f"""
Activity Type: {activity_type}
Activity: {activity_text}

Analyze this activity.
"""
        
        chat = self._create_chat(system_message, f"activity_analysis_{datetime.utcnow().isoformat()}")
        message = UserMessage(text=user_prompt)
        response = await chat.send_message(message)
        
        try:
            cleaned = response.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            if cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()
            
            return json.loads(cleaned)
        except json.JSONDecodeError:
            return {
                "summary": activity_text,
                "tags": [activity_type],
                "place_name": None,
                "actions": []
            }

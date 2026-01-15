import os
import requests
from typing import List


def get_llm_config():
    """Get LLM configuration from environment variables"""
    return {
        'endpoint': os.environ.get('LLM_ENDPOINT', ''),
        'api_key': os.environ.get('LLM_API_KEY', ''),
        'model': os.environ.get('LLM_MODEL', 'gpt-4'),
        'available_models': os.environ.get('LLM_AVAILABLE_MODELS', 'gpt-4,gpt-3.5-turbo').split(',')
    }


def call_llm(prompt: str, system_prompt: str = None) -> str:
    """
    Make a call to the LLM endpoint
    
    Args:
        prompt: The user prompt
        system_prompt: Optional system prompt
        
    Returns:
        The LLM response text
    """
    config = get_llm_config()
    
    if not config['endpoint']:
        return "LLM endpoint not configured. Please set LLM_ENDPOINT in .env file."
    
    try:
        # Adjust this based on your actual LLM endpoint format
        # This is a generic OpenAI-compatible format
        headers = {
            'Content-Type': 'application/json',
        }
        
        if config['api_key']:
            headers['Authorization'] = f"Bearer {config['api_key']}"
        
        messages = []
        if system_prompt:
            messages.append({'role': 'system', 'content': system_prompt})
        messages.append({'role': 'user', 'content': prompt})
        
        payload = {
            'model': config['model'],
            'messages': messages,
            'temperature': 0.7,
            'max_tokens': 2000
        }
        
        response = requests.post(
            config['endpoint'],
            headers=headers,
            json=payload,
            timeout=30
        )
        
        response.raise_for_status()
        result = response.json()
        
        # Extract the response text (adjust based on your endpoint format)
        if 'choices' in result:
            return result['choices'][0]['message']['content']
        elif 'response' in result:
            return result['response']
        else:
            return str(result)
            
    except Exception as e:
        return f"Error calling LLM: {str(e)}"


def generate_daily_plan(projects) -> str:
    """
    Generate a daily action plan based on all projects and their tasks
    
    Args:
        projects: List of Project objects with tasks
        
    Returns:
        Markdown-formatted daily plan
    """
    # Build context from projects
    context = "Here are my current projects and their open tasks:\n\n"
    
    for project in projects:
        priority_label = {1: 'HIGH', 2: 'MEDIUM', 3: 'LOW'}.get(project.priority, 'UNKNOWN')
        context += f"## {project.name} (Priority: {priority_label})\n"
        
        if project.description:
            context += f"Description: {project.description}\n"
        
        if project.current_status:
            context += f"Current Status: {project.current_status}\n"
        
        # Get open tasks for this project
        open_tasks = [task for task in project.tasks if task.status != 'completed']
        
        if open_tasks:
            context += "\nOpen Tasks:\n"
            for task in sorted(open_tasks, key=lambda t: (t.priority, t.due_date or '')):
                priority_label = {1: 'HIGH', 2: 'MEDIUM', 3: 'LOW'}.get(task.priority, 'UNKNOWN')
                due_info = f" (Due: {task.due_date.strftime('%Y-%m-%d')})" if task.due_date else ""
                context += f"- [{priority_label}] {task.title}{due_info}\n"
        else:
            context += "\nNo open tasks.\n"
        
        context += "\n"
    
    system_prompt = """You are a productivity assistant helping to plan daily work activities. 
    Given information about multiple projects and their tasks, create a prioritized daily action plan.
    Focus on high-priority items, upcoming deadlines, and provide a realistic workload.
    Format your response in clear markdown with specific action items."""
    
    user_prompt = f"""{context}
    
Based on this information, please create a prioritized daily action plan for today. 
Consider:
1. Project priorities
2. Task urgency and due dates
3. Task priorities
4. Realistic workload for one day

Provide a clear, actionable plan in markdown format."""
    
    return call_llm(user_prompt, system_prompt)


def generate_status_update(project, recent_logs, recent_tasks) -> str:
    """
    Generate an updated project status based on recent logs and tasks
    
    Args:
        project: Project object
        recent_logs: List of recent Log objects
        recent_tasks: List of recent Task objects
        
    Returns:
        Markdown-formatted status update
    """
    context = f"Project: {project.name}\n\n"
    
    if project.current_status:
        context += f"Previous Status:\n{project.current_status}\n\n"
    
    if recent_logs:
        context += "Recent Activity Logs:\n"
        for log in recent_logs:
            date_str = log.log_date.strftime('%Y-%m-%d') if log.log_date else 'Unknown'
            title = f" - {log.title}" if log.title else ""
            context += f"- [{date_str}]{title}\n  {log.content}\n\n"
    
    if recent_tasks:
        context += "\nRecent Tasks:\n"
        for task in recent_tasks:
            status_label = task.status.upper()
            context += f"- [{status_label}] {task.title}\n"
            if task.description:
                context += f"  {task.description}\n"
    
    system_prompt = """You are a project management assistant. Based on recent activity logs and tasks,
    generate a concise, professional current status update for the project.
    The status should be in markdown format and include:
    - Current progress/state
    - Recent accomplishments
    - Active work items
    - Any blockers or issues
    Keep it concise but informative."""
    
    user_prompt = f"""{context}
    
Based on this information, please write an updated "Current Status" section for this project.
Format your response in markdown."""
    
    return call_llm(user_prompt, system_prompt)

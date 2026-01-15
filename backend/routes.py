from flask import jsonify, request
from app import app, db
from models import User, Project, Task, Log, Attachment, Contact
from datetime import datetime
from llm_service import generate_daily_plan, generate_status_update


# ============= USER ROUTES =============

@app.route('/api/users', methods=['GET'])
def get_users():
    users = User.query.all()
    return jsonify([user.to_dict() for user in users])


@app.route('/api/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    user = User.query.get_or_404(user_id)
    return jsonify(user.to_dict())


@app.route('/api/users', methods=['POST'])
def create_user():
    data = request.json
    # Check if user with this email already exists
    existing_user = User.query.filter_by(email=data['email']).first()
    if existing_user:
        return jsonify(existing_user.to_dict()), 200
    
    user = User(
        username=data['username'],
        email=data['email']
    )
    db.session.add(user)
    db.session.commit()
    return jsonify(user.to_dict()), 201


# ============= PROJECT ROUTES =============

@app.route('/api/projects', methods=['GET'])
def get_projects():
    user_id = request.args.get('user_id')
    query = Project.query
    if user_id:
        query = query.filter_by(user_id=user_id)
    projects = query.order_by(Project.priority, Project.name).all()
    return jsonify([project.to_dict() for project in projects])


@app.route('/api/projects/<int:project_id>', methods=['GET'])
def get_project(project_id):
    project = Project.query.get_or_404(project_id)
    return jsonify(project.to_dict(include_relations=True))


@app.route('/api/projects', methods=['POST'])
def create_project():
    data = request.json
    project = Project(
        user_id=data['user_id'],
        name=data['name'],
        description=data.get('description'),
        current_status=data.get('current_status'),
        priority=data.get('priority', 3)
    )
    db.session.add(project)
    db.session.commit()
    return jsonify(project.to_dict()), 201


@app.route('/api/projects/<int:project_id>', methods=['PUT'])
def update_project(project_id):
    project = Project.query.get_or_404(project_id)
    data = request.json
    
    if 'name' in data:
        project.name = data['name']
    if 'description' in data:
        project.description = data['description']
    if 'current_status' in data:
        project.current_status = data['current_status']
    if 'priority' in data:
        project.priority = data['priority']
    
    db.session.commit()
    return jsonify(project.to_dict())


@app.route('/api/projects/<int:project_id>', methods=['DELETE'])
def delete_project(project_id):
    project = Project.query.get_or_404(project_id)
    db.session.delete(project)
    db.session.commit()
    return '', 204


# ============= TASK ROUTES =============

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    project_id = request.args.get('project_id')
    status = request.args.get('status')
    date = request.args.get('date')  # For daily view
    
    query = Task.query
    
    if project_id:
        query = query.filter_by(project_id=project_id)
    
    if status:
        query = query.filter_by(status=status)
    
    if date:
        # Get open tasks for daily view
        query = query.filter(Task.status != 'completed')
    
    tasks = query.order_by(Task.order_index, Task.priority, Task.due_date).all()
    return jsonify([task.to_dict() for task in tasks])


@app.route('/api/tasks/<int:task_id>', methods=['GET'])
def get_task(task_id):
    task = Task.query.get_or_404(task_id)
    return jsonify(task.to_dict())


@app.route('/api/tasks', methods=['POST'])
def create_task():
    data = request.json
    
    # Get max order_index for the project
    max_order = db.session.query(db.func.max(Task.order_index))\
        .filter_by(project_id=data['project_id']).scalar() or 0
    
    task = Task(
        project_id=data['project_id'],
        title=data['title'],
        description=data.get('description'),
        status=data.get('status', 'open'),
        priority=data.get('priority', 3),
        due_date=datetime.fromisoformat(data['due_date']) if data.get('due_date') else None,
        order_index=max_order + 1
    )
    db.session.add(task)
    db.session.commit()
    return jsonify(task.to_dict()), 201


@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    task = Task.query.get_or_404(task_id)
    data = request.json
    
    if 'title' in data:
        task.title = data['title']
    if 'description' in data:
        task.description = data['description']
    if 'status' in data:
        task.status = data['status']
        if data['status'] == 'completed' and not task.completed_at:
            task.completed_at = datetime.utcnow()
        elif data['status'] != 'completed':
            task.completed_at = None
    if 'priority' in data:
        task.priority = data['priority']
    if 'due_date' in data:
        task.due_date = datetime.fromisoformat(data['due_date']) if data['due_date'] else None
    
    db.session.commit()
    return jsonify(task.to_dict())


@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    task = Task.query.get_or_404(task_id)
    db.session.delete(task)
    db.session.commit()
    return '', 204


@app.route('/api/tasks/reorder', methods=['POST'])
def reorder_tasks():
    """Update order_index for multiple tasks"""
    data = request.json  # Expected: [{'id': task_id, 'order_index': new_index}, ...]
    
    for item in data:
        task = Task.query.get(item['id'])
        if task:
            task.order_index = item['order_index']
    
    db.session.commit()
    return jsonify({'success': True})


# ============= LOG ROUTES =============

@app.route('/api/logs', methods=['GET'])
def get_logs():
    project_id = request.args.get('project_id')
    date = request.args.get('date')  # For daily view (YYYY-MM-DD)
    
    query = Log.query
    
    if project_id:
        query = query.filter_by(project_id=project_id)
    
    if date:
        date_obj = datetime.fromisoformat(date).date()
        query = query.filter(db.func.date(Log.log_date) == date_obj)
    
    logs = query.order_by(Log.log_date.desc()).all()
    return jsonify([log.to_dict() for log in logs])


@app.route('/api/logs/<int:log_id>', methods=['GET'])
def get_log(log_id):
    log = Log.query.get_or_404(log_id)
    return jsonify(log.to_dict())


@app.route('/api/logs', methods=['POST'])
def create_log():
    data = request.json
    log = Log(
        project_id=data['project_id'],
        title=data.get('title'),
        content=data['content'],
        log_date=datetime.fromisoformat(data['log_date']) if data.get('log_date') else datetime.utcnow()
    )
    db.session.add(log)
    db.session.commit()
    return jsonify(log.to_dict()), 201


@app.route('/api/logs/<int:log_id>', methods=['PUT'])
def update_log(log_id):
    log = Log.query.get_or_404(log_id)
    data = request.json
    
    if 'title' in data:
        log.title = data['title']
    if 'content' in data:
        log.content = data['content']
    if 'log_date' in data:
        log.log_date = datetime.fromisoformat(data['log_date']) if data['log_date'] else None
    
    db.session.commit()
    return jsonify(log.to_dict())


@app.route('/api/logs/<int:log_id>', methods=['DELETE'])
def delete_log(log_id):
    log = Log.query.get_or_404(log_id)
    db.session.delete(log)
    db.session.commit()
    return '', 204


# ============= ATTACHMENT ROUTES =============

@app.route('/api/attachments', methods=['GET'])
def get_attachments():
    project_id = request.args.get('project_id')
    query = Attachment.query
    
    if project_id:
        query = query.filter_by(project_id=project_id)
    
    attachments = query.order_by(Attachment.order_index).all()
    return jsonify([att.to_dict() for att in attachments])


@app.route('/api/attachments/<int:attachment_id>', methods=['GET'])
def get_attachment(attachment_id):
    attachment = Attachment.query.get_or_404(attachment_id)
    return jsonify(attachment.to_dict())


@app.route('/api/attachments', methods=['POST'])
def create_attachment():
    data = request.json
    
    # Get max order_index for the project
    max_order = db.session.query(db.func.max(Attachment.order_index))\
        .filter_by(project_id=data['project_id']).scalar() or 0
    
    attachment = Attachment(
        project_id=data['project_id'],
        name=data['name'],
        url=data['url'],
        description=data.get('description'),
        order_index=max_order + 1
    )
    db.session.add(attachment)
    db.session.commit()
    return jsonify(attachment.to_dict()), 201


@app.route('/api/attachments/<int:attachment_id>', methods=['PUT'])
def update_attachment(attachment_id):
    attachment = Attachment.query.get_or_404(attachment_id)
    data = request.json
    
    if 'name' in data:
        attachment.name = data['name']
    if 'url' in data:
        attachment.url = data['url']
    if 'description' in data:
        attachment.description = data['description']
    
    db.session.commit()
    return jsonify(attachment.to_dict())


@app.route('/api/attachments/<int:attachment_id>', methods=['DELETE'])
def delete_attachment(attachment_id):
    attachment = Attachment.query.get_or_404(attachment_id)
    db.session.delete(attachment)
    db.session.commit()
    return '', 204


@app.route('/api/attachments/reorder', methods=['POST'])
def reorder_attachments():
    """Update order_index for multiple attachments"""
    data = request.json  # Expected: [{'id': attachment_id, 'order_index': new_index}, ...]
    
    for item in data:
        attachment = Attachment.query.get(item['id'])
        if attachment:
            attachment.order_index = item['order_index']
    
    db.session.commit()
    return jsonify({'success': True})


# ============= CONTACT ROUTES =============

@app.route('/api/contacts', methods=['GET'])
def get_contacts():
    project_id = request.args.get('project_id')
    query = Contact.query
    
    if project_id:
        query = query.filter_by(project_id=project_id)
    
    contacts = query.order_by(Contact.name).all()
    return jsonify([contact.to_dict() for contact in contacts])


@app.route('/api/contacts/<int:contact_id>', methods=['GET'])
def get_contact(contact_id):
    contact = Contact.query.get_or_404(contact_id)
    return jsonify(contact.to_dict())


@app.route('/api/contacts', methods=['POST'])
def create_contact():
    data = request.json
    contact = Contact(
        project_id=data['project_id'],
        name=data['name'],
        role=data.get('role'),
        email=data.get('email'),
        phone=data.get('phone'),
        notes=data.get('notes')
    )
    db.session.add(contact)
    db.session.commit()
    return jsonify(contact.to_dict()), 201


@app.route('/api/contacts/<int:contact_id>', methods=['PUT'])
def update_contact(contact_id):
    contact = Contact.query.get_or_404(contact_id)
    data = request.json
    
    if 'name' in data:
        contact.name = data['name']
    if 'role' in data:
        contact.role = data['role']
    if 'email' in data:
        contact.email = data['email']
    if 'phone' in data:
        contact.phone = data['phone']
    if 'notes' in data:
        contact.notes = data['notes']
    
    db.session.commit()
    return jsonify(contact.to_dict())


@app.route('/api/contacts/<int:contact_id>', methods=['DELETE'])
def delete_contact(contact_id):
    contact = Contact.query.get_or_404(contact_id)
    db.session.delete(contact)
    db.session.commit()
    return '', 204


# ============= AI/LLM ROUTES =============

@app.route('/api/ai/daily-plan', methods=['POST'])
def create_daily_plan():
    """Generate AI-powered daily plan based on all projects and tasks"""
    data = request.json
    user_id = data.get('user_id')
    
    # Get all projects and open tasks for the user
    projects = Project.query.filter_by(user_id=user_id).all()
    
    plan = generate_daily_plan(projects)
    return jsonify({'plan': plan})


@app.route('/api/ai/generate-status/<int:project_id>', methods=['POST'])
def generate_project_status(project_id):
    """Generate updated status based on recent logs and tasks"""
    project = Project.query.get_or_404(project_id)
    
    # Get recent logs (last 10)
    recent_logs = Log.query.filter_by(project_id=project_id)\
        .order_by(Log.log_date.desc()).limit(10).all()
    
    # Get recent tasks
    recent_tasks = Task.query.filter_by(project_id=project_id)\
        .order_by(Task.created_at.desc()).limit(10).all()
    
    status = generate_status_update(project, recent_logs, recent_tasks)
    return jsonify({'status': status})

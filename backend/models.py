from app import db
from datetime import datetime
from sqlalchemy import Integer, String, Text, DateTime, Boolean, ForeignKey, Float
from sqlalchemy.orm import relationship


class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(Integer, primary_key=True)
    username = db.Column(String(80), unique=True, nullable=False)
    email = db.Column(String(120), unique=True, nullable=False)
    created_at = db.Column(DateTime, default=datetime.utcnow)
    
    projects = relationship('Project', back_populates='user', cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Project(db.Model):
    __tablename__ = 'projects'
    
    id = db.Column(Integer, primary_key=True)
    user_id = db.Column(Integer, ForeignKey('users.id'), nullable=False)
    name = db.Column(String(200), nullable=False)
    description = db.Column(Text)
    current_status = db.Column(Text)  # Markdown field
    priority = db.Column(Integer, default=3)  # 1=High, 2=Medium, 3=Low
    created_at = db.Column(DateTime, default=datetime.utcnow)
    updated_at = db.Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship('User', back_populates='projects')
    tasks = relationship('Task', back_populates='project', cascade='all, delete-orphan')
    logs = relationship('Log', back_populates='project', cascade='all, delete-orphan')
    attachments = relationship('Attachment', back_populates='project', cascade='all, delete-orphan')
    contacts = relationship('Contact', back_populates='project', cascade='all, delete-orphan')
    
    def to_dict(self, include_relations=False):
        data = {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.name,
            'description': self.description,
            'current_status': self.current_status,
            'priority': self.priority,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
        
        if include_relations:
            data['tasks'] = [task.to_dict() for task in self.tasks]
            data['logs'] = [log.to_dict() for log in self.logs]
            data['attachments'] = [att.to_dict() for att in self.attachments]
            data['contacts'] = [contact.to_dict() for contact in self.contacts]
        
        return data


class Task(db.Model):
    __tablename__ = 'tasks'
    
    id = db.Column(Integer, primary_key=True)
    project_id = db.Column(Integer, ForeignKey('projects.id'), nullable=False)
    title = db.Column(String(300), nullable=False)
    description = db.Column(Text)  # Markdown field
    status = db.Column(String(20), default='open')  # open, in_progress, completed
    priority = db.Column(Integer, default=3)  # 1=High, 2=Medium, 3=Low
    due_date = db.Column(DateTime)
    order_index = db.Column(Integer, default=0)  # For manual reordering
    created_at = db.Column(DateTime, default=datetime.utcnow)
    updated_at = db.Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    completed_at = db.Column(DateTime)
    
    project = relationship('Project', back_populates='tasks')
    
    def to_dict(self):
        return {
            'id': self.id,
            'project_id': self.project_id,
            'title': self.title,
            'description': self.description,
            'status': self.status,
            'priority': self.priority,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'order_index': self.order_index,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'project_name': self.project.name if self.project else None
        }


class Log(db.Model):
    __tablename__ = 'logs'
    
    id = db.Column(Integer, primary_key=True)
    project_id = db.Column(Integer, ForeignKey('projects.id'), nullable=False)
    title = db.Column(String(300))
    content = db.Column(Text, nullable=False)  # Markdown field
    log_date = db.Column(DateTime, default=datetime.utcnow)
    created_at = db.Column(DateTime, default=datetime.utcnow)
    
    project = relationship('Project', back_populates='logs')
    
    def to_dict(self):
        return {
            'id': self.id,
            'project_id': self.project_id,
            'title': self.title,
            'content': self.content,
            'log_date': self.log_date.isoformat() if self.log_date else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'project_name': self.project.name if self.project else None
        }


class Attachment(db.Model):
    __tablename__ = 'attachments'
    
    id = db.Column(Integer, primary_key=True)
    project_id = db.Column(Integer, ForeignKey('projects.id'), nullable=False)
    name = db.Column(String(300), nullable=False)
    url = db.Column(String(500), nullable=False)  # Link to file
    description = db.Column(Text)
    order_index = db.Column(Integer, default=0)  # For manual reordering
    created_at = db.Column(DateTime, default=datetime.utcnow)
    
    project = relationship('Project', back_populates='attachments')
    
    def to_dict(self):
        return {
            'id': self.id,
            'project_id': self.project_id,
            'name': self.name,
            'url': self.url,
            'description': self.description,
            'order_index': self.order_index,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Contact(db.Model):
    __tablename__ = 'contacts'
    
    id = db.Column(Integer, primary_key=True)
    project_id = db.Column(Integer, ForeignKey('projects.id'), nullable=False)
    name = db.Column(String(200), nullable=False)
    role = db.Column(String(200))
    email = db.Column(String(200))
    phone = db.Column(String(50))
    notes = db.Column(Text)
    created_at = db.Column(DateTime, default=datetime.utcnow)
    
    project = relationship('Project', back_populates='contacts')
    
    def to_dict(self):
        return {
            'id': self.id,
            'project_id': self.project_id,
            'name': self.name,
            'role': self.role,
            'email': self.email,
            'phone': self.phone,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

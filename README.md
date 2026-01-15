# Project Manager

A full-stack web application for managing multiple work projects with task tracking, activity logging, and AI-powered features.

## Features

### Core Functionality
- **Two Main Views**:
  - **Daily View**: See all open tasks organized by project and priority, create daily activity logs
  - **Project View**: Comprehensive project management with tasks, logs, attachments, and contacts

### Key Features
- 📋 **Task Management**: Create, edit, and track tasks with priorities, due dates, and status
- 📝 **Activity Logging**: Log daily activities and progress for each project
- 📎 **Attachments**: Store links to documents, files, or network paths (no file uploads)
- 👥 **Contacts**: Manage project stakeholders and their contact information
- 🔄 **Drag & Drop**: Reorder tasks and attachments by dragging
- ✍️ **Markdown Support**: Rich text formatting for descriptions, notes, and status updates
- 🤖 **AI Integration**: 
  - Generate daily action plans based on all your projects
  - Auto-generate project status updates from recent logs and tasks

### MS Office Integration
- Attachments support file paths and network UNC paths (e.g., `\\\\server\\share\\file.xlsx`)
- Email addresses in contacts are clickable `mailto:` links
- Export-friendly data structure

## Technology Stack

- **Backend**: Python Flask with SQLAlchemy
- **Database**: SQLite
- **Frontend**: React.js with React Router
- **UI Components**: Custom modals, drag-and-drop (react-beautiful-dnd)
- **Markdown**: react-markdown for rendering and editing

## Installation & Setup

### Prerequisites
- Python 3.8+ 
- Node.js 14+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Create and activate virtual environment**:
   ```bash
   python -m venv .venv
   
   # On macOS/Linux:
   source .venv/bin/activate
   
   # On Windows:
   .venv\\Scripts\\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment** (optional, for AI features):
   ```bash
   cp .env.example .env
   # Edit .env and add your LLM endpoint details
   ```

5. **Run the backend**:
   ```bash
   python app.py
   ```
   
   The Flask API will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory** (in a new terminal):
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```
   
   The React app will open at `http://localhost:3000`

## Usage

### First Run
On first launch, a default user will be created automatically. The app is designed for single-user local use.

### Creating Your First Project
1. Navigate to the "Projects" page
2. Click "+ Add Project"
3. Fill in project details (name, description, priority, status)
4. Save

### Daily Workflow
1. Start in **Daily View** to see all open tasks across projects
2. Click "🤖 Generate Daily Plan" to get AI-powered task prioritization
3. Click "+ Add Log" to record activities as you work
4. Select the project for each log entry
5. All logs from the day stay visible in the Daily View

### Project Management
1. Go to **Projects** and click on a project
2. **Project View** shows:
   - Current status (with AI generation option)
   - Tasks (filterable by status)
   - Activity logs
   - Attachments
   - Contacts
3. Use drag handles (⋮⋮) to reorder tasks and attachments
4. Edit/delete items using the action buttons

### Using AI Features

The app supports integration with LLM endpoints for AI-powered features:

1. **Daily Planning**: Analyzes all projects, tasks, priorities, and due dates to suggest a daily action plan
2. **Status Generation**: Reviews recent logs and tasks to generate an updated project status

To enable:
1. Copy `backend/.env.example` to `backend/.env`
2. Configure your LLM endpoint:
   ```
   LLM_ENDPOINT=https://your-llm-endpoint/v1/chat/completions
   LLM_API_KEY=your-api-key
   LLM_MODEL=gpt-4
   ```

### Markdown Tips
Most text fields support Markdown:
- `**bold**` → **bold**
- `*italic*` → *italic*
- `# Heading` → Heading
- `- List item` → • List item
- `[link text](url)` → clickable link

### Attachments & MS Office Integration
- Use file paths: `C:\\Users\\username\\Documents\\file.xlsx`
- Use network paths: `\\\\server\\share\\folder\\file.docx`
- Use URLs: `https://sharepoint.com/site/document`
- All attachment links are clickable and will open in your default application

## Database

The SQLite database (`project_manager.db`) will be created automatically in the `backend/` directory on first run.

### Data Model
- **Users**: Basic user information
- **Projects**: Project details with priority and status
- **Tasks**: Tasks with status, priority, due dates, and manual ordering
- **Logs**: Activity logs with timestamps
- **Attachments**: Links/references to external files
- **Contacts**: Project stakeholder information

## Development

### Backend Structure
```
backend/
├── app.py              # Flask application and configuration
├── models.py           # SQLAlchemy database models
├── routes.py           # API endpoints
├── llm_service.py      # AI/LLM integration
└── requirements.txt    # Python dependencies
```

### Frontend Structure
```
frontend/src/
├── App.js              # Main app with routing
├── api.js              # API client functions
├── components/
│   ├── DailyView.js    # Daily view component
│   ├── ProjectView.js  # Project detail component
│   ├── ProjectList.js  # Projects list component
│   ├── MarkdownEditor.js   # Markdown editor with preview
│   ├── MarkdownRenderer.js # Markdown display
│   └── *Modal.js       # CRUD modals for each entity
```

## API Endpoints

### Projects
- `GET /api/projects?user_id={id}` - List projects
- `GET /api/projects/{id}` - Get project with relations
- `POST /api/projects` - Create project
- `PUT /api/projects/{id}` - Update project
- `DELETE /api/projects/{id}` - Delete project

### Tasks
- `GET /api/tasks?project_id={id}&status={status}` - List tasks
- `POST /api/tasks` - Create task
- `PUT /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task
- `POST /api/tasks/reorder` - Update task order

### Logs
- `GET /api/logs?project_id={id}&date={YYYY-MM-DD}` - List logs
- `POST /api/logs` - Create log
- `PUT /api/logs/{id}` - Update log
- `DELETE /api/logs/{id}` - Delete log

### Attachments
- `GET /api/attachments?project_id={id}` - List attachments
- `POST /api/attachments` - Create attachment
- `PUT /api/attachments/{id}` - Update attachment
- `DELETE /api/attachments/{id}` - Delete attachment
- `POST /api/attachments/reorder` - Update attachment order

### Contacts
- `GET /api/contacts?project_id={id}` - List contacts
- `POST /api/contacts` - Create contact
- `PUT /api/contacts/{id}` - Update contact
- `DELETE /api/contacts/{id}` - Delete contact

### AI Features
- `POST /api/ai/daily-plan` - Generate daily action plan
- `POST /api/ai/generate-status/{project_id}` - Generate project status

## Troubleshooting

### Backend won't start
- Ensure virtual environment is activated
- Check all dependencies are installed: `pip install -r requirements.txt`
- Verify Python version: `python --version` (3.8+)

### Frontend won't start
- Delete `node_modules` and `package-lock.json`, then run `npm install` again
- Check Node version: `node --version` (14+)

### Database errors
- Delete `project_manager.db` to reset the database (⚠️ loses all data)
- The database will be recreated on next backend start

### AI features not working
- Check `.env` file configuration
- Verify LLM endpoint is accessible
- Check backend console for error messages

## Future Enhancements

Potential additions:
- Multi-user support with authentication
- File upload support (currently only links)
- Calendar view for tasks and deadlines
- Email notifications
- Export to Excel/PDF
- Mobile responsive design improvements
- Real-time collaboration
- Project templates

## License

This is a personal project management tool. Modify and use as needed.

## Support

For issues or questions, refer to the code comments or modify as needed for your environment.

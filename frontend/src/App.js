import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import DailyView from './components/DailyView';
import ProjectView from './components/ProjectView';
import ProjectList from './components/ProjectList';
import './App.css';

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    // For now, use a default user. In production, implement proper authentication
    fetch('http://localhost:5001/api/users')
      .then(res => res.json())
      .then(users => {
        if (users.length > 0) {
          setCurrentUser(users[0]);
        } else {
          // Create a default user
          fetch('http://localhost:5001/api/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: 'default_user',
              email: 'user@example.com'
            })
          })
            .then(res => res.json())
            .then(user => setCurrentUser(user));
        }
      })
      .catch(err => console.error('Error fetching users:', err));
  }, []);

  if (!currentUser) {
    return <div>Loading...</div>;
  }

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="App">
        <nav className="navbar">
          <div className="nav-brand">Project Manager</div>
          <div className="nav-links">
            <Link to="/">Daily View</Link>
            <Link to="/projects">Projects</Link>
          </div>
          <div className="nav-user">
            {currentUser.username}
          </div>
        </nav>
        
        <div className="container">
          <Routes>
            <Route path="/" element={<DailyView userId={currentUser.id} />} />
            <Route path="/projects" element={<ProjectList userId={currentUser.id} />} />
            <Route path="/project/:projectId" element={<ProjectView userId={currentUser.id} />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;

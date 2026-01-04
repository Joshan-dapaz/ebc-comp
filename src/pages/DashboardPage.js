import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useSettings } from '../context/SettingsContext';
import './DashboardPage.css';

function DashboardPage({ logout }) {
  const navigate = useNavigate();
  const { t } = useSettings();

  // --- STATE ---
  const [user, setUser] = useState({ username: '', wallet_balance: 0, id: null });
  const [projects, setProjects] = useState([]);
  
  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showManageModal, setShowManageModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '', description: '', wage: '', workers: 1, deadline: ''
  });

  // Cost Preview
  const totalCost = (formData.wage * formData.workers) || 0;

  // --- 1. FETCH DATA ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await api.get('user-info/');
        setUser(userRes.data);
        
        // Fetch Projects (Backend should return all OPEN projects)
        const projectRes = await api.get('projects/');
        setProjects(projectRes.data);
      } catch (error) {
        if (error.response && error.response.status === 401) logout();
      }
    };
    fetchData();
  }, [logout]);

  // --- HANDLERS ---

  // 2. CREATE PROJECT
  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      // Calculate revenue automatically
      const calculatedRevenue = parseFloat(formData.wage) * parseInt(formData.workers);

      const payload = {
        title: formData.title,
        description: formData.description,
        wage_per_worker: parseFloat(formData.wage),
        max_workers: parseInt(formData.workers),
        deadline: formData.deadline,
        total_revenue: calculatedRevenue 
      };

      const res = await api.post('projects/', payload);
      setProjects([res.data, ...projects]); 
      setShowCreateModal(false);
      setFormData({ title: '', description: '', wage: '', workers: 1, deadline: '' });
      alert("Project Published! 🚀");
    } catch (error) {
      console.error("Create Error:", error.response?.data);
      alert("Failed to create project: " + JSON.stringify(error.response?.data || "Check inputs"));
    }
  };

  // 3. ACCEPT PROJECT
  const handleAcceptProject = async (project) => {
    if (!window.confirm(`Accept this project for $${project.wage_per_worker}?`)) return;

    try {
      await api.post(`projects/${project.id}/interact/`, { action: 'ACCEPTED' });
      
      const updatedProjects = projects.map(p => {
        if (p.id === project.id) {
          const newInteractions = [
            ...(p.interactions || []), 
            { worker: user.id, worker_name: user.username, status: 'ACCEPTED' }
          ];
          return { ...p, interactions: newInteractions };
        }
        return p;
      });
      setProjects(updatedProjects);
      alert("You have accepted this project! ✅");
    } catch (error) {
      alert(error.response?.data?.error || "Failed to accept project.");
    }
  };

  // 4. DELETE PROJECT
  const handleDeleteProject = async () => {
    if (!selectedProject) return;
    if (window.confirm("Delete project?")) {
      try {
        await api.delete(`projects/${selectedProject.id}/`);
        setProjects(projects.filter(p => p.id !== selectedProject.id));
        setShowManageModal(false);
      } catch (error) { alert("Failed to delete."); }
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openManageModal = (p) => { setSelectedProject(p); setShowManageModal(true); };

  return (
    <div className="dashboard-container">
      
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-glow"></div>
          <h2>{t('appName')}</h2>
        </div>
        <nav className="sidebar-nav">
          <button className="nav-item active">📊 {t('dashboard')}</button>
          <button className="nav-item" onClick={() => navigate('/wallet')}>💳 {t('wallet')}</button>
          <button className="nav-item" onClick={() => navigate('/settings')}>⚙️ {t('settings')}</button>
        </nav>
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={logout}>{t('signOut')}</button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="dashboard-header">
          <div className="header-text">
            <h1>{t('welcome')} <span className="highlight">{user.username}</span></h1>
            <p>{t('manageFunds')}</p>
          </div>
          <div className="header-actions">
            {/* UPDATED: Only shows Initial, removed logic for img src={user.avatar} */}
            <div className="profile-pic">
                {user.username.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* STATS */}
        <section className="stats-grid">
          <div className="stat-card earning">
            <div className="icon-wrapper green">💰</div>
            <div className="stat-info">
              <h3>{t('totalBalance')}</h3>
              <p className="stat-value">Tzs {parseFloat(user.wallet_balance).toLocaleString()}</p>
            </div>
          </div>
          <div className="stat-card done">
            <div className="icon-wrapper blue">✅</div>
            <div className="stat-info">
              <h3>{t('activeProjects')}</h3>
              <p className="stat-value">{projects.length}</p>
            </div>
          </div>
        </section>

        {/* PROJECTS SECTION */}
        <section className="projects-section">
          <div className="section-header">
            <h2>{t('activeProjects')}</h2>
          </div>

          <div className="projects-grid">
            {/* Create Button */}
            <div className="project-card new-project" onClick={() => setShowCreateModal(true)}>
              <div className="plus-icon">+</div>
              <h3>{t('createProject')}</h3>
            </div>

            {/* Project List */}
            {projects.length === 0 ? <div className="no-projects">{t('noProjects')}</div> : 
              projects.map((project) => {
                
                const acceptedWorkers = project.interactions?.filter(i => i.status === 'ACCEPTED') || [];
                const currentCount = acceptedWorkers.length;
                const isFull = currentCount >= project.max_workers;
                
                const isMyProject = project.poster === user.id || project.poster_name === user.username;
                const haveIAccepted = acceptedWorkers.some(i => i.worker === user.id || i.worker_name === user.username);

                return (
                  <div className="project-card" key={project.id}>
                    <div className="card-top">
                        <div className={`project-status ${project.status.toLowerCase()}`}>{project.status}</div>
                        
                        {isMyProject && (
                          <button className="manage-btn" onClick={() => openManageModal(project)}>⚙️ Manage</button>
                        )}
                    </div>
                    
                    <h3>{project.title}</h3>
                    <p className="project-desc">{project.description}</p>
                    
                    <div className="project-meta">
                      <span>📅 {project.deadline}</span>
                      <span>💵 Tzs {project.wage_per_worker}</span>
                    </div>

                    <div className="worker-progress">
                       <div className="progress-text">
                         <span>Staffing: {currentCount} / {project.max_workers}</span>
                         {isFull && <span className="full-badge">FULL</span>}
                       </div>
                       <div className="progress-bar">
                          <div className="fill" style={{ width: `${(currentCount / project.max_workers) * 100}%` }}></div>
                       </div>
                    </div>

                    {!isMyProject && (
                      <button 
                        className={`accept-btn ${isFull || haveIAccepted ? 'disabled' : ''}`} 
                        onClick={() => handleAcceptProject(project)}
                        disabled={isFull || haveIAccepted}
                      >
                        {haveIAccepted ? "✅ Applied" : isFull ? "🔒 Full" : "Apply Now"}
                      </button>
                    )}
                  </div>
                );
              })
            }
          </div>
        </section>
      </main>

      {/* CREATE PROJECT MODAL */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2>✨ {t('newProjectTitle')}</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label>{t('labelTitle')}</label>
                <input type="text" name="title" value={formData.title} onChange={handleInputChange} required autoFocus />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>👥 {t('labelTeam')}</label>
                  <input type="number" name="workers" min="1" value={formData.workers} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>💰 {t('labelWage')}</label>
                  <input type="number" name="wage" value={formData.wage} onChange={handleInputChange} required />
                </div>
              </div>
              <div className="form-group">
                <label>📅 {t('labelDeadline')}</label>
                <input type="date" name="deadline" value={formData.deadline} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label>📝 {t('labelDesc')}</label>
                <textarea name="description" rows="3" value={formData.description} onChange={handleInputChange}></textarea>
              </div>
              <div className="cost-preview">
                <span className="cost-label">{t('labelBudget')}</span>
                <span className="cost-value">Tzs {totalCost.toLocaleString()}</span>
              </div>
              <button type="submit" className="btn-submit">{t('btnLaunch')} 🚀</button>
            </form>
          </div>
        </div>
      )}

      {/* MANAGE MODAL */}
      {showManageModal && selectedProject && (
        <div className="modal-overlay">
          <div className="modal-card manage-card">
            <div className="modal-header">
              <h2>⚙️ {t('manageProject')}</h2>
              <button className="close-btn" onClick={() => setShowManageModal(false)}>×</button>
            </div>
            <div className="manage-content">
              <h3>{selectedProject.title}</h3>
              <div className="manage-stats">
                 <div className="m-stat"><span className="label">{t('labelWage')}</span><span className="value">{selectedProject.wage_per_worker}</span></div>
                 <div className="m-stat"><span className="label">{t('applications')}</span><span className="value">{selectedProject.interactions?.length || 0}</span></div>
              </div>
              <div className="workers-list">
                 <h4>📋 {t('workersActivity')}</h4>
                 {!selectedProject.interactions || selectedProject.interactions.length === 0 ? (
                     <p className="no-data">...</p>
                 ) : (
                     <div className="table-container">
                        {selectedProject.interactions.map((worker, i) => (
                            <div className="worker-row" key={i}>
                                <span className="w-name">👤 {worker.worker_name}</span>
                                <span className="w-status">{worker.status}</span>
                            </div>
                        ))}
                     </div>
                 )}
              </div>
              <button className="btn-delete" onClick={handleDeleteProject}>🗑️ {t('deleteProject')}</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default DashboardPage;
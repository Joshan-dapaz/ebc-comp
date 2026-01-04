import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import api from '../api'; 
import './SettingsPage.css';

// --- TRANSLATION DICTIONARY ---
const translations = {
  en: {
    dashboard: "Dashboard",
    projects: "My Projects",
    wallet: "Wallet",
    settings: "Settings",
    signOut: "Sign Out",
    headerTitle: "Settings",
    headerDesc: "Manage your account preferences and security",
    menuProfile: "Edit Profile",
    menuSecurity: "Security",
    menuAppearance: "Appearance",
    menuNotifs: "Notifications",
    // Profile
    profileInfo: "Profile Information",
    photoTitle: "Profile Photo",
    photoDesc: "Click the pencil icon to upload a new photo",
    fullName: "Full Name",
    email: "Email Address",
    phone: "Phone Number",
    bio: "Job Title / Bio",
    save: "Save Changes",
    saving: "Saving...",
    saved: "Saved!",
    // Security
    secTitle: "Security & Password",
    currPass: "Current Password",
    newPass: "New Password",
    confPass: "Confirm New Password",
    twoFactor: "Two-Factor Authentication (2FA)",
    twoFactorDesc: "Add an extra layer of security to your account",
    smsVer: "SMS Verification",
    smsDesc: "Receive verification codes via text message",
    updateSec: "Update Security",
    // Appearance
    appTitle: "App Appearance",
    lang: "Language",
    curr: "Currency Format",
    darkMode: "Dark Mode",
    darkDesc: "Reduce eye strain with a dark interface theme",
    anim: "Animations",
    animDesc: "Enable smooth transitions and visual effects",
    compact: "Compact Mode",
    compactDesc: "Display more content by reducing spacing",
    savePref: "Save Preferences",
    // Notifications
    notifTitle: "Notification Preferences",
    emailNotif: "Email Notifications",
    emailDesc: "Receive updates about your projects via email",
    pushNotif: "Push Notifications",
    pushDesc: "Receive real-time alerts on your mobile device",
    marketNotif: "Marketing & Offers",
    marketDesc: "Receive news about new features and promos",
    projUpdate: "Project Updates",
    projDesc: "Get notified when there are changes to your projects",
    comments: "Comments & Mentions",
    commentsDesc: "Receive notifications when someone mentions you"
  },
  sw: {
    dashboard: "Dashibodi",
    projects: "Miradi Yangu",
    wallet: "Mkoba",
    settings: "Mipangilio",
    signOut: "Ondoka",
    headerTitle: "Mipangilio",
    headerDesc: "Dhibiti mapendeleo ya akaunti yako na usalama",
    menuProfile: "Badilisha Wasifu",
    menuSecurity: "Usalama",
    menuAppearance: "Muonekano",
    menuNotifs: "Arifa",
    // Profile
    profileInfo: "Taarifa za Wasifu",
    photoTitle: "Picha ya Wasifu",
    photoDesc: "Bofya ikoni ya penseli kupakia picha mpya",
    fullName: "Jina Kamili",
    email: "Barua Pepe",
    phone: "Nambari ya Simu",
    bio: "Kazi / Wasifu",
    save: "Hifadhi Mabadiliko",
    saving: "Inahifadhi...",
    saved: "Imehifadhiwa!",
    // Security
    secTitle: "Usalama na Nenosiri",
    currPass: "Nenosiri la Sasa",
    newPass: "Nenosiri Mpya",
    confPass: "Thibitisha Nenosiri Mpya",
    twoFactor: "Uthibitishaji wa Hatua Mbili (2FA)",
    twoFactorDesc: "Ongeza usalama zaidi kwenye akaunti yako",
    smsVer: "Uthibitishaji wa SMS",
    smsDesc: "Pokea nambari za uthibitishaji kupitia ujumbe mfupi",
    updateSec: "Sasisha Usalama",
    // Appearance
    appTitle: "Muonekano wa Programu",
    lang: "Lugha",
    curr: "Format ya Sarafu",
    darkMode: "Hali ya Giza",
    darkDesc: "Punguza mwanga mkali kwa kutumia mandhari nyeusi",
    anim: "Mifumo ya Kusogeza",
    animDesc: "Washa miondoko laini na athari za kuona",
    compact: "Hali ya Kubana",
    compactDesc: "Onyesha maudhui zaidi kwa kupunguza nafasi",
    savePref: "Hifadhi Mapendeleo",
    // Notifications
    notifTitle: "Mapendeleo ya Arifa",
    emailNotif: "Arifa za Barua Pepe",
    emailDesc: "Pokea sasisho kuhusu miradi yako kwa barua pepe",
    pushNotif: "Arifa za Simu",
    pushDesc: "Pokea taarifa za papo hapo kwenye simu yako",
    marketNotif: "Masoko na Matoleo",
    marketDesc: "Pokea habari kuhusu vipengele vipya na promosheni",
    projUpdate: "Sasisho za Miradi",
    projDesc: "Pata arifa pindi mabadiliko yanapotokea kwenye miradi",
    comments: "Maoni na Kutajwa",
    commentsDesc: "Pokea arifa mtu anapokutaja au kutoa maoni"
  },
};

function SettingsPage({ logout }) {
  const navigate = useNavigate();
  const { theme, language, user: globalUser, setUser: setGlobalUser, updateSettings, t: contextT } = useSettings();
  
  const [activeTab, setActiveTab] = useState('profile');
  const [saveStatus, setSaveStatus] = useState('');

  // --- ORIGINAL STATE (Fallback) ---
  const [user, setUser] = useState({
    username: 'James Evance',
    email: 'james@ebc.com',
    phone: '0755 *** 890',
    bio: 'Senior Project Manager',
    avatar: null
  });

  const [preferences, setPreferences] = useState({
    theme: 'dark', // 'dark' or 'light'
    language: 'en',
    currency: 'TZS',
    notifications: {
      email: true,
      push: false,
      marketing: false
    }
  });

  // --- BACKEND INTEGRATION STATES ---
  // INITIALIZE EMPTY - No "James Evance"
  const [profileData, setProfileData] = useState({
    username: '', email: '', phone_number: '', bio: '', avatar: null
  });
  const [passData, setPassData] = useState({ old: '', new: '', confirm: '' });
  
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(null);

  // LOAD REAL DATA
  // Load global user data into form when it arrives
  useEffect(() => {
    if (globalUser) {
      setProfileData({
        username: globalUser.username || '',
        email: globalUser.email || '',
        phone_number: globalUser.phone_number || '',
        bio: globalUser.bio || '',
        avatar: globalUser.avatar // URL from Django
      });
    }
  }, [globalUser]);

  // --- THEME EFFECT ---
  useEffect(() => {
    const currentTheme = theme || preferences.theme;
    if (currentTheme === 'light') {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
  }, [theme, preferences.theme]);

  // Helper to get text - prioritize context translations, fallback to local
  const t = (key) => {
    if (contextT) {
      const translated = contextT(key);
      if (translated && translated !== key) return translated;
    }
    return translations[language || preferences.language][key] || translations['en'][key];
  };

  const getInitials = (name) => {
    const nameToUse = profileData.username || user.username || '';
    return nameToUse.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  // --- ORIGINAL HANDLERS (Fallback) ---
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setUser({ ...user, avatar: imageUrl });
    }
  };

  const handleInputChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleToggle = (setting) => {
    setPreferences(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [setting]: !prev.notifications[setting]
      }
    }));
  };

  const handleThemeToggle = () => {
    setPreferences(prev => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark'
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaveStatus('saving');
    setTimeout(() => {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(''), 2000);
    }, 800);
  };

  // --- BACKEND HANDLERS ---
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaveStatus('saving');
    const formData = new FormData();
    formData.append('username', profileData.username);
    formData.append('email', profileData.email);
    formData.append('phone_number', profileData.phone_number);
    formData.append('bio', profileData.bio);
    if (avatarFile) formData.append('avatar', avatarFile);

    try {
      const res = await api.patch('user-info/', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
      setGlobalUser(res.data);
      setSaveStatus('saved');
      setPreview(null);
    } catch (error) { 
      setSaveStatus(''); 
      alert("Error saving profile."); 
    }
    setTimeout(() => setSaveStatus(''), 2000);
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (passData.new !== passData.confirm) {
      alert("Passwords do not match");
      return;
    }

    try {
      await api.post('change-password/', {
        old_password: passData.old,
        new_password: passData.new
      });
      alert("Password changed successfully!");
      setPassData({ old: '', new: '', confirm: '' });
    } catch (error) {
      alert(error.response?.data?.error || "Failed to change password");
    }
  };

  const handlePreferenceChange = (key, value) => {
    if (updateSettings) {
      updateSettings({ [key]: value });
    } else {
      setPreferences(prev => ({ ...prev, [key]: value }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  // Determine which user data to use
  const currentUserData = globalUser ? profileData : user;
  const currentTheme = theme || preferences.theme;
  const currentLanguage = language || preferences.language;

  // Helper to construct full image URL
  const getAvatarUrl = () => {
    if (preview) return preview; // Show local preview if uploading
    if (profileData.avatar) {
        // If it's already a full URL, use it. If relative, prepend backend URL.
        return profileData.avatar.startsWith('http') 
          ? profileData.avatar 
          : `http://127.0.0.1:8000${profileData.avatar}`;
    }
    return null; // No avatar
  };

  return (
    <div className="dashboard-container">
      
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-glow"></div>
          <h2>EBC</h2>
        </div>
        <nav className="sidebar-nav">
          <button className="nav-item" onClick={() => navigate('/dashboard')}>
            📊 {t('dashboard')}
          </button>
          
          <button className="nav-item" onClick={() => navigate('/wallet')}>
            💳 {t('wallet')}
          </button>
          <button className="nav-item active">
            ⚙️ {t('settings')}
          </button>
        </nav>
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={logout}>{t('signOut')}</button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="dashboard-header">
          <div className="header-text">
            <h1>{t('headerTitle')}</h1>
            <p>{t('headerDesc')}</p>
          </div>
        </header>

        <div className="settings-layout">
          
          {/* LEFT MENU */}
          <div className="settings-menu">
            <button 
              className={`menu-btn ${activeTab === 'profile' ? 'active' : ''}`} 
              onClick={() => setActiveTab('profile')}
            >
              <span>👤</span>
              <span>{t('menuProfile')}</span>
            </button>
            <button 
              className={`menu-btn ${activeTab === 'security' ? 'active' : ''}`} 
              onClick={() => setActiveTab('security')}
            >
              <span>🔐</span>
              <span>{t('menuSecurity')}</span>
            </button>
            <button 
              className={`menu-btn ${activeTab === 'appearance' ? 'active' : ''}`} 
              onClick={() => setActiveTab('appearance')}
            >
              <span>🎨</span>
              <span>{t('menuAppearance')}</span>
            </button>
            <button 
              className={`menu-btn ${activeTab === 'notifications' ? 'active' : ''}`} 
              onClick={() => setActiveTab('notifications')}
            >
              <span>🔔</span>
              <span>{t('menuNotifs')}</span>
            </button>
          </div>

          {/* RIGHT CONTENT CARD */}
          <div className="settings-card">
            
            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
              <form onSubmit={globalUser ? handleProfileSave : handleSave} className="fade-in">
                <h3>{t('profileInfo')}</h3>
                
                <div className="profile-upload-section">
                  <div className="avatar-preview">
                    {getAvatarUrl() ? (
                      <img src={getAvatarUrl()} alt="Profile" />
                    ) : (
                      <span className="initials">{getInitials(currentUserData.username)}</span>
                    )}
                    <label htmlFor="file-upload" className="edit-icon">✎</label>
                    <input 
                      id="file-upload" 
                      type="file" 
                      accept="image/*" 
                      onChange={globalUser ? handleFileChange : handlePhotoUpload} 
                      hidden 
                    />
                  </div>
                  <div className="upload-text">
                    <h4>{t('photoTitle')}</h4>
                    <p>{t('photoDesc')}</p>
                  </div>
                </div>

                <div className="form-grid">
                  <div className="field-group">
                    <label>{t('fullName')}</label>
                    <input 
                      type="text" 
                      className="clean-input" 
                      value={globalUser ? profileData.username : user.username} 
                      onChange={globalUser ? 
                        (e) => setProfileData({...profileData, username: e.target.value}) : 
                        handleInputChange} 
                      required 
                    />
                  </div>
                  <div className="field-group">
                    <label>{t('email')}</label>
                    <input 
                      type="email" 
                      className="clean-input" 
                      value={globalUser ? profileData.email : user.email} 
                      onChange={globalUser ? 
                        (e) => setProfileData({...profileData, email: e.target.value}) : 
                        handleInputChange} 
                      required 
                    />
                  </div>
                  <div className="field-group">
                    <label>{t('phone')}</label>
                    <input 
                      type="text" 
                      className="clean-input" 
                      value={globalUser ? profileData.phone_number : user.phone} 
                      onChange={globalUser ? 
                        (e) => setProfileData({...profileData, phone_number: e.target.value}) : 
                        handleInputChange} 
                    />
                  </div>
                  <div className="field-group">
                    <label>{t('bio')}</label>
                    <input 
                      type="text" 
                      className="clean-input" 
                      value={globalUser ? profileData.bio : user.bio} 
                      onChange={globalUser ? 
                        (e) => setProfileData({...profileData, bio: e.target.value}) : 
                        handleInputChange} 
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button type="submit" className="save-btn">
                    <span>
                      {saveStatus === 'saving' ? t('saving') : 
                       saveStatus === 'saved' ? t('saved') : 
                       t('save')}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {/* SECURITY TAB */}
            {activeTab === 'security' && (
              <form onSubmit={globalUser ? handlePasswordSave : handleSave} className="fade-in">
                <h3>{t('secTitle')}</h3>
                <div className="field-group">
                  <label>{t('currPass')}</label>
                  <input 
                    type="password" 
                    placeholder="••••••••" 
                    className="clean-input" 
                    value={globalUser ? passData.old : ''}
                    onChange={globalUser ? 
                      (e) => setPassData({...passData, old: e.target.value}) : 
                      undefined}
                  />
                </div>
                <div className="form-grid">
                  <div className="field-group">
                    <label>{t('newPass')}</label>
                    <input 
                      type="password" 
                      placeholder="••••••••" 
                      className="clean-input"
                      value={globalUser ? passData.new : ''}
                      onChange={globalUser ? 
                        (e) => setPassData({...passData, new: e.target.value}) : 
                        undefined}
                    />
                  </div>
                  <div className="field-group">
                    <label>{t('confPass')}</label>
                    <input 
                      type="password" 
                      placeholder="••••••••" 
                      className="clean-input"
                      value={globalUser ? passData.confirm : ''}
                      onChange={globalUser ? 
                        (e) => setPassData({...passData, confirm: e.target.value}) : 
                        undefined}
                    />
                  </div>
                </div>
                <div className="divider"></div>
                <div className="toggle-row">
                  <div className="toggle-info">
                    <h4>🔒 {t('twoFactor')}</h4>
                    <p>{t('twoFactorDesc')}</p>
                  </div>
                  <label className="switch">
                    <input type="checkbox" />
                    <span className="slider round"></span>
                  </label>
                </div>
                <div className="toggle-row">
                  <div className="toggle-info">
                    <h4>📱 {t('smsVer')}</h4>
                    <p>{t('smsDesc')}</p>
                  </div>
                  <label className="switch">
                    <input type="checkbox" />
                    <span className="slider round"></span>
                  </label>
                </div>
                <div className="form-actions">
                  <button type="submit" className="save-btn">
                    <span>
                      {saveStatus === 'saving' ? '...' : 
                       saveStatus === 'saved' ? t('saved') : 
                       t('updateSec')}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {/* APPEARANCE TAB */}
            {activeTab === 'appearance' && (
              <form onSubmit={!globalUser ? handleSave : undefined} className="fade-in">
                <h3>{t('appTitle')}</h3>
                <div className="form-grid">
                  <div className="field-group">
                    <label>{t('lang')}</label>
                    <select 
                      value={currentLanguage} 
                      onChange={(e) => handlePreferenceChange('language', e.target.value)}
                      className="clean-select"
                    >
                      <option value="en">🇺🇸 English</option>
                      <option value="sw">🇹🇿 Swahili</option>
                    </select>
                  </div>
                  <div className="field-group">
                    <label>{t('curr')}</label>
                    <select 
                      value={preferences.currency} 
                      onChange={(e) => setPreferences({...preferences, currency: e.target.value})}
                      className="clean-select"
                    >
                      <option value="TZS">Tanzanian Shilling (Tzs)</option>
                      <option value="USD">US Dollar ($)</option>
                    </select>
                  </div>
                </div>
                <div className="divider"></div>
                
                {/* DARK MODE TOGGLE (FUNCTIONAL) */}
                <div className="toggle-row">
                  <div className="toggle-info">
                    <h4>{currentTheme === 'dark' ? '🌙' : '☀️'} {t('darkMode')}</h4>
                    <p>{t('darkDesc')}</p>
                  </div>
                  <label className="switch">
                    <input 
                      type="checkbox" 
                      checked={currentTheme === 'dark'} 
                      onChange={() => handlePreferenceChange('theme', currentTheme === 'dark' ? 'light' : 'dark')}
                    />
                    <span className="slider round"></span>
                  </label>
                </div>

                <div className="toggle-row">
                  <div className="toggle-info">
                    <h4>✨ {t('anim')}</h4>
                    <p>{t('animDesc')}</p>
                  </div>
                  <label className="switch">
                    <input type="checkbox" defaultChecked />
                    <span className="slider round"></span>
                  </label>
                </div>
                
                <div className="form-actions">
                  {!globalUser && (
                    <button type="submit" className="save-btn">
                      <span>{t('savePref')}</span>
                    </button>
                  )}
                </div>
              </form>
            )}

            {/* NOTIFICATIONS TAB */}
            {activeTab === 'notifications' && (
              <div className="fade-in">
                <h3>{t('notifTitle')}</h3>
                <div className="toggle-row">
                  <div className="toggle-info">
                    <h4>📧 {t('emailNotif')}</h4>
                    <p>{t('emailDesc')}</p>
                  </div>
                  <label className="switch">
                    <input 
                      type="checkbox" 
                      checked={preferences.notifications.email} 
                      onChange={() => handleToggle('email')} 
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
                <div className="toggle-row">
                  <div className="toggle-info">
                    <h4>📱 {t('pushNotif')}</h4>
                    <p>{t('pushDesc')}</p>
                  </div>
                  <label className="switch">
                    <input 
                      type="checkbox" 
                      checked={preferences.notifications.push} 
                      onChange={() => handleToggle('push')} 
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
                <div className="toggle-row">
                  <div className="toggle-info">
                    <h4>🎯 {t('marketNotif')}</h4>
                    <p>{t('marketDesc')}</p>
                  </div>
                  <label className="switch">
                    <input 
                      type="checkbox" 
                      checked={preferences.notifications.marketing} 
                      onChange={() => handleToggle('marketing')} 
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}

export default SettingsPage;
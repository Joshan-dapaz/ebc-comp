import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../utils/translations';
import api from '../api'; 

const SettingsContext = createContext();

// --- COOKIE HELPERS ---
const setCookie = (name, value, days = 365) => {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = name + '=' + encodeURIComponent(value) + '; expires=' + expires + '; path=/';
};

const getCookie = (name) => {
  return document.cookie.split('; ').reduce((r, v) => {
    const parts = v.split('=');
    return parts[0] === name ? decodeURIComponent(parts[1]) : r;
  }, '');
};

export const SettingsProvider = ({ children }) => {
  // 1. Initialize State from Cookie -> LocalStorage -> Default
  const [theme, setTheme] = useState(() => {
    return getCookie('appTheme') || localStorage.getItem('appTheme') || 'dark';
  });
  
  const [language, setLanguage] = useState(() => {
    return getCookie('appLanguage') || localStorage.getItem('appLanguage') || 'en';
  });

  const [user, setUser] = useState(null);

  // 2. Fetch User Settings from DB on Load
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('user-info/');
        const dbUser = res.data;
        
        // If DB has settings, update local state
        if (dbUser.theme) {
          setTheme(dbUser.theme);
          setCookie('appTheme', dbUser.theme);
        }
        if (dbUser.language) {
          setLanguage(dbUser.language);
          setCookie('appLanguage', dbUser.language);
        }
        
        setUser(dbUser);
      } catch (err) {
        console.log("Error fetching settings, using local cookies.");
      }
    };
    fetchSettings();
  }, []);

  // 3. Sync Theme
  useEffect(() => {
    setCookie('appTheme', theme);
    localStorage.setItem('appTheme', theme);
    if (theme === 'light') {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
  }, [theme]);

  // 4. Sync Language
  useEffect(() => {
    setCookie('appLanguage', language);
    localStorage.setItem('appLanguage', language);
  }, [language]);

  // 5. Update Settings (Sends FormData to backend)
  const updateSettings = async (updates) => {
    // Optimistic Update
    if (updates.theme) setTheme(updates.theme);
    if (updates.language) setLanguage(updates.language);

    try {
      // Use FormData because your backend uses MultiPartParser
      const formData = new FormData();
      Object.keys(updates).forEach(key => {
        formData.append(key, updates[key]);
      });

      await api.patch('user-info/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } catch (error) {
      console.error("Failed to save settings to DB", error);
    }
  };

  const t = (key) => {
    return translations[language][key] || key;
  };

  return (
    <SettingsContext.Provider value={{ theme, language, user, setUser, updateSettings, t }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
// src/App.jsx (نسخه کامل با Tab)
import React, { useState, useEffect } from 'react';
import StepWizard from './components/StepWizard';
import DataManager from './components/DataManager';
import BackToTop from './components/BackToTop';
import { initDB } from './services/database';
import './styles/main.css';
import './styles/components.css';
import './styles/app.css';

function App() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [dbReady, setDbReady] = useState(false);
  const [activeTab, setActiveTab] = useState('form');

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    initDB().then(() => {
      setDbReady(true);
      console.log('Database initialized successfully');
    }).catch(error => {
      console.error('Failed to initialize database:', error);
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!dbReady) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>در حال راه‌اندازی سیستم ذخیره‌سازی آفلاین...</p>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1>📋 سامانه جمع‌آوری اطلاعات گردشگری</h1>
          <p>فرم آفلاین ثبت مکان‌های گردشگری ایران</p>
        </div>
        
        <div className="status-bar">
          <div className={`status-indicator ${isOnline ? 'online' : 'offline'}`}>
            {isOnline ? '🌐 آنلاین' : '📴 آفلاین'}
          </div>
          <div className={`status-indicator ${dbReady ? 'ready' : 'loading'}`}>
            {dbReady ? '💾 ذخیره‌سازی آماده' : '🔄 در حال راه‌اندازی...'}
          </div>
        </div>
      </header>

      <div className="tabs-container">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'form' ? 'active' : ''}`}
            onClick={() => setActiveTab('form')}
          >
            📝 فرم جدید
          </button>
          <button
            className={`tab ${activeTab === 'manager' ? 'active' : ''}`}
            onClick={() => setActiveTab('manager')}
          >
            📊 مدیریت داده‌ها
          </button>
        </div>
      </div>

      <main className="app-main">
        {activeTab === 'form' ? (
          <>
            <div className="welcome-section">
              <div className="welcome-card">
                <h2>👋 به سامانه خوش آمدید</h2>
                <p>
                  این فرم برای جمع‌آوری اطلاعات مکان‌های گردشگری طراحی شده است.
                  <br />
                  می‌توانید به صورت <strong>کاملاً آفلاین</strong> اطلاعات را وارد کنید.
                </p>
                
                <div className="features">
                  <div className="feature">
                    <span>✅</span>
                    <span>بدون نیاز به اینترنت</span>
                  </div>
                  <div className="feature">
                    <span>✅</span>
                    <span>ذخیره خودکار اطلاعات</span>
                  </div>
                  <div className="feature">
                    <span>✅</span>
                    <span>خروجی ZIP استاندارد</span>
                  </div>
                  <div className="feature">
                    <span>✅</span>
                    <span>مدیریت داده‌های ذخیره شده</span>
                  </div>
                </div>
              </div>
            </div>
            <StepWizard />
          </>
        ) : (
          <DataManager />
        )}
      </main>

      <BackToTop />
      
      <footer className="app-footer">
        <p>
          توسعه داده شده برای پروژه گردشگری ایران | 
          تمام داده‌ها به صورت آفلاین ذخیره می‌شوند | 
          نسخه ۱.۱.۰
        </p>
      </footer>
    </div>
  );
}

export default App;
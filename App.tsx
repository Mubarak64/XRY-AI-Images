
import React, { useState, useEffect, useCallback } from 'react';
import GeneratorPage from './components/GeneratorPage';
import LandingPage from './components/LandingPage';
import AuthForm from './components/AuthForm';
import Header from './components/Header';
import Footer from './components/Footer';
import PurchaseCreditsPage from './components/PurchaseCreditsPage';
import PaymentHistoryPage from './components/PaymentHistoryPage';
import AdminPage from './components/AdminPage';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import type { User } from './types';
import { api } from './services/api';

export type Page = 'landing' | 'login' | 'register' | 'generator' | 'purchase' | 'history' | 'admin';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState<Page>('landing');
  const [loading, setLoading] = useState(true);

  const navigate = (newPage: Page) => {
    setPage(newPage);
    window.scrollTo(0, 0);
  };
  
  const handleLogout = () => {
    api.logout();
    setUser(null);
    navigate('landing');
  };

  const checkAuth = useCallback(async () => {
    setLoading(true);
    const token = localStorage.getItem('authToken');
    if (token) {
      try {
        const profile = await api.getProfile();
        setUser(profile);
        if (profile.role === 'admin') {
          setPage('admin');
        } else {
          setPage('generator');
        }
      } catch (error) {
        console.error("Session expired", error);
        handleLogout();
      }
    } else {
      setPage('landing');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    checkAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  const onAuthSuccess = (authedUser: User) => {
      setUser(authedUser);
      if (authedUser.role === 'admin') {
        navigate('admin');
      } else {
        navigate('generator');
      }
  };

  const renderPage = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="elegant-loader"></div>
        </div>
      );
    }
    
    // The key ensures React re-mounts the component on page change, allowing animations to trigger
    const pageContent = () => {
        switch(page) {
          case 'landing':
            return <LandingPage onNavigate={navigate} />;
          case 'login':
            return <AuthForm mode="login" onNavigate={navigate} onAuthSuccess={onAuthSuccess} />;
          case 'register':
            return <AuthForm mode="register" onNavigate={navigate} onAuthSuccess={onAuthSuccess} />;
          case 'generator':
            return user ? <GeneratorPage user={user} setUser={setUser}/> : <LandingPage onNavigate={navigate} />;
          case 'purchase':
            return user ? <PurchaseCreditsPage onNavigate={navigate} /> : <LandingPage onNavigate={navigate} />;
          case 'history':
            return user ? <PaymentHistoryPage /> : <LandingPage onNavigate={navigate} />;
          case 'admin':
            return user && user.role === 'admin' ? <AdminPage /> : <LandingPage onNavigate={navigate} />;
          default:
            return <LandingPage onNavigate={navigate} />;
        }
    }

    return <div key={page} className="animate-fade-in">{pageContent()}</div>;
  }

  return (
    <ThemeProvider>
      <AuthProvider user={user} setUser={setUser} logout={handleLogout}>
        <div className="min-h-screen flex flex-col bg-white dark:bg-black transition-colors duration-500">
          <Header onNavigate={navigate} />
          <main className="flex-grow">
            {renderPage()}
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

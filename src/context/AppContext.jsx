import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem('emi-theme') || 'dark');
  const [currency, setCurrency] = useState(() => localStorage.getItem('emi-currency') || 'INR');
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('emi-history') || '[]'); }
    catch { return []; }
  });
  const [activeTab, setActiveTab] = useState('calculator');

  useEffect(() => {
    document.body.className = theme === 'light' ? 'light-mode' : '';
    localStorage.setItem('emi-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('emi-currency', currency);
  }, [currency]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  const saveToHistory = (calc) => {
    const newHistory = [{ ...calc, id: Date.now(), date: new Date().toLocaleString() }, ...history].slice(0, 10);
    setHistory(newHistory);
    localStorage.setItem('emi-history', JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('emi-history');
  };

  return (
    <AppContext.Provider value={{ theme, toggleTheme, currency, setCurrency, history, saveToHistory, clearHistory, activeTab, setActiveTab }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
};

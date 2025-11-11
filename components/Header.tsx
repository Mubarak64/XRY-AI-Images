
import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Sun, Moon, LogOut, User as UserIcon, CreditCard, History, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import type { Page } from '../App';

interface HeaderProps {
    onNavigate: (page: Page) => void;
}

const ThemeToggle: React.FC = () => {
    const { theme, toggleTheme } = useTheme();
    return (
        <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-all duration-300"
            aria-label="Toggle theme"
        >
            <div className="relative w-5 h-5">
                <Sun size={20} className={`absolute transition-all duration-300 transform ${theme === 'dark' ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'}`} />
                <Moon size={20} className={`absolute transition-all duration-300 transform ${theme === 'dark' ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'}`} />
            </div>
        </button>
    );
};

const UserMenu: React.FC<{ onNavigate: (page: Page) => void }> = ({ onNavigate }) => {
    const { user, logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    if (!user) return null;

    const menuItems = user.role === 'admin' ? [
        { label: 'Admin Dashboard', icon: LayoutDashboard, page: 'admin' as Page },
        { label: 'Logout', icon: LogOut, action: logout }
    ] : [
        { label: 'Buy Credits', icon: CreditCard, page: 'purchase' as Page },
        { label: 'Payment History', icon: History, page: 'history' as Page },
        { label: 'Logout', icon: LogOut, action: logout }
    ];

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 h-10 w-10 justify-center rounded-full bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
            >
                <span className="sr-only">Open user menu</span>
                <UserIcon size={20} className="text-gray-600 dark:text-gray-300" />
            </button>
            <div 
                className={`absolute right-0 mt-2 w-64 origin-top-right rounded-2xl shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none transition-all duration-300 ease-in-out ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}
            >
                <div className="glass-card overflow-hidden rounded-2xl">
                    <div className="px-4 py-3 border-b border-white/10">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{user.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                    </div>
                    <div className="py-2">
                        {menuItems.map(item => (
                            <button
                                key={item.label}
                                onClick={() => {
                                    if (item.page) onNavigate(item.page);
                                    if (item.action) item.action();
                                    setIsOpen(false);
                                }}
                                className="w-full text-left flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
                            >
                                <item.icon size={16} />
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const Header: React.FC<HeaderProps> = ({ onNavigate }) => {
    const { user } = useAuth();

    return (
        <header className="sticky top-0 z-50">
            <div className="absolute inset-0 h-full w-full bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-white/10 dark:border-gray-800/50"></div>
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
                <div className="flex items-center justify-between h-20">
                    <div 
                        className="flex items-center gap-3 cursor-pointer group"
                        onClick={() => onNavigate(user ? (user.role === 'admin' ? 'admin' : 'generator') : 'landing')}
                    >
                        <div className="h-10 w-10 bg-indigo-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Sparkles className="text-white" size={24} />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                            XRY AI Images
                        </span>
                    </div>

                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        {user ? (
                            <div className="flex items-center gap-4">
                                <div className="hidden sm:flex items-center gap-2 text-sm font-medium bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-full">
                                    <Sparkles size={16} className="text-indigo-500" />
                                    <span>{user.credits} Credits</span>
                                </div>
                                <UserMenu onNavigate={onNavigate} />
                            </div>
                        ) : (
                            <button
                                onClick={() => onNavigate('login')}
                                className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-full shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all transform hover:scale-105"
                            >
                                Login
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;


import React, { useState, FormEvent } from 'react';
import type { Page } from '../App';
import type { User } from '../types';
import { api } from '../services/api';
import { Sparkles, Loader2 } from 'lucide-react';

interface AuthFormProps {
  mode: 'login' | 'register';
  onNavigate: (page: Page) => void;
  onAuthSuccess: (user: User) => void;
}

const AuthForm: React.FC<AuthFormProps> = ({ mode, onNavigate, onAuthSuccess }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const isRegister = mode === 'register';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isRegister) {
      if (password.length < 8) {
        setError("Password must be at least 8 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setIsLoading(true);
    try {
      let result;
      if (isRegister) {
        result = await api.register(name, email, password);
      } else {
        result = await api.login(email, password);
      }
      onAuthSuccess(result.user);
    } catch (err: any) {
      setError(err.message || "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClasses = "block w-full rounded-xl border-0 py-3 px-4 text-gray-900 dark:text-white bg-white/50 dark:bg-black/20 shadow-sm ring-1 ring-inset ring-gray-300/50 dark:ring-white/10 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-inset focus:ring-indigo-500 sm:text-sm sm:leading-6 transition-all duration-300";

  return (
    <div className="flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 aurora-background"></div>
        <div className="sm:mx-auto sm:w-full sm:max-w-md relative">
            <div className="text-center">
                <div className="inline-block p-3 bg-indigo-600 rounded-full">
                    <Sparkles className="h-8 w-8 text-white" />
                </div>
                <h2 className="mt-6 text-center text-3xl font-bold leading-9 tracking-tight text-gray-900 dark:text-white">
                {isRegister ? 'Create Your Account' : 'Welcome Back'}
                </h2>
            </div>

            <div className="mt-10 glass-card p-8 rounded-3xl shadow-2xl">
                <form className="space-y-6" onSubmit={handleSubmit}>
                {isRegister && (
                    <div>
                    <label htmlFor="name" className="block text-sm font-medium leading-6 text-gray-900 dark:text-white">
                        Full Name
                    </label>
                    <div className="mt-2">
                        <input id="name" name="name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} className={inputClasses}/>
                    </div>
                    </div>
                )}
                <div>
                    <label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900 dark:text-white">
                    Email address
                    </label>
                    <div className="mt-2">
                    <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClasses}/>
                    </div>
                </div>
                <div>
                    <div className="flex items-center justify-between">
                    <label htmlFor="password" className="block text-sm font-medium leading-6 text-gray-900 dark:text-white">
                        Password
                    </label>
                    </div>
                    <div className="mt-2">
                    <input id="password" name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClasses}/>
                    </div>
                </div>
                {isRegister && (
                    <div>
                    <label htmlFor="confirm-password" className="block text-sm font-medium leading-6 text-gray-900 dark:text-white">
                        Confirm Password
                    </label>
                    <div className="mt-2">
                        <input id="confirm-password" name="confirm-password" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputClasses}/>
                    </div>
                    </div>
                )}

                {error && <p className="text-sm text-red-400">{error}</p>}
                
                <div>
                    <button
                    type="submit"
                    disabled={isLoading}
                    className="flex w-full justify-center items-center gap-2 rounded-xl bg-indigo-600 px-3 py-3 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-all transform hover:scale-105"
                    >
                    {isLoading && <Loader2 className="animate-spin" size={20} />}
                    {isRegister ? 'Register' : 'Sign in'}
                    </button>
                </div>
                </form>

                <p className="mt-10 text-center text-sm text-gray-500 dark:text-gray-400">
                    {isRegister ? 'Already a member? ' : 'Not a member? '}
                    <button onClick={() => onNavigate(isRegister ? 'login' : 'register')} className="font-semibold leading-6 text-indigo-600 dark:text-indigo-400 hover:text-indigo-500">
                        {isRegister ? 'Sign in' : 'Start generating for free'}
                    </button>
                </p>
            </div>
        </div>
    </div>
  );
};

export default AuthForm;

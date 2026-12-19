import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, Eye, EyeOff, Lock, User } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { adminLogin, isAdminAuthenticated } from '../lib/adminAuth';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAdminAuthenticated()) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminLogin(username, password)) {
      navigate('/admin', { replace: true });
    } else {
      setError('Incorrect username or password. Please try again.');
    }
  };

  return (
    <div className="pt-28 sm:pt-32 pb-24 px-4 sm:px-6 min-h-screen flex items-start justify-center">
      <SeoHead title="Admin Login" canonicalPath="/admin/login" noIndex />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-[2.5rem] clay-card-static p-8 sm:p-10"
      >
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 rounded-full bg-sage flex items-center justify-center shadow-[0_10px_24px_-8px_rgba(47,102,82,0.6)] mb-4">
            <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none">
              <path
                d="M9 21C9 21 11 12 22 10C22 10 21 21 12 22"
                stroke="#FBF9F5"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path d="M9 21L17 14" stroke="#D47A53" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-forest">Admin Login</h1>
          <p className="text-sm text-stone mt-1.5">Sign in to manage the Sourabh SEO website content.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-username" className="block text-xs font-semibold text-forest mb-1.5">
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-stone absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError(null);
                }}
                placeholder="Your admin username"
                className="w-full pl-11 pr-4 py-3 rounded-full text-sm clay-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-forest mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                placeholder="Your admin password"
                className="w-full pl-11 pr-12 py-3 rounded-full text-sm clay-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-stone hover:text-forest transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-[1.25rem] bg-terra-soft text-[#a04120] text-xs font-semibold px-4 py-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-full clay-btn-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            Sign In to Admin
          </button>
        </form>

        <p className="text-[11px] text-stone text-center mt-6 leading-relaxed">
          This area is reserved for the website owner. The public site stays fully open for all visitors.
        </p>
      </motion.div>
    </div>
  );
}
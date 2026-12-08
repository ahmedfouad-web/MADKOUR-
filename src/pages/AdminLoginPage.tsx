import { ShieldCheck } from 'lucide-react';
import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { api } from '../services/api';

export function AdminLoginPage() {
  const { t } = useLanguage();
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.adminLogin({ email, password });
      setUser(res.user);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white border border-[#C8B99F] p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto bg-[#252422] text-[#B49A70] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-semibold text-[#252422]">{t.admin.loginTitle}</h1>
          <p className="text-xs text-[#252422]/65">{t.admin.loginSubtitle}</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-800 px-3.5 py-2.5 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#252422]/80 mb-1">
              {t.account.email}
            </label>
            <input
              required
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#252422]/80 mb-1">
              {t.account.password}
            </label>
            <input
              required
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#F5F1E9]/40 border border-[#C8B99F] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#252422]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-[#252422] text-[#F5F1E9] hover:bg-[#3a3835] text-xs uppercase tracking-wider font-semibold transition-colors"
          >
            {t.account.signIn}
          </button>
        </form>
      </div>
    </div>
  );
}

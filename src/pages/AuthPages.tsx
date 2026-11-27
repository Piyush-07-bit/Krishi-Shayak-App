import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, LogIn, ShieldCheck, Sprout, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';

export const LoginPage: React.FC = () => {
  const { lang, loginUser } = useApp();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('farmer@krishisahayak.in');
  const [password, setPassword] = useState('farmer123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submitLogin = async (idVal: string, pwVal: string) => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: idVal, password: pwVal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      loginUser(data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-xl bg-emerald-700 text-white mx-auto flex items-center justify-center">
          <Sprout className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === 'hi' ? 'किसान लॉगिन' : 'Farmer & Officer Login'}
        </h1>
        <p className="text-sm text-slate-600">
          {lang === 'hi'
            ? 'अपने सवाल, खेत डायरी और फसल सलाह सहेजने के लिए लॉगिन करें।'
            : 'Sign in to save your query history, farm diary, and personalized crop context.'}
        </p>
      </div>

      {/* 1-Click Demo Logins */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => submitLogin('farmer@krishisahayak.in', 'farmer123')}
          className="px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5"
        >
          <LogIn className="w-4 h-4" />
          <span>{t(lang, 'demoFarmer')}</span>
        </button>
        <button
          type="button"
          onClick={() => submitLogin('officer@krishisahayak.in', 'officer123')}
          className="px-3 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-bold flex items-center justify-center gap-1.5"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{t(lang, 'demoExpert')}</span>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitLogin(identifier, password);
        }}
        className="space-y-4"
      >
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            {lang === 'hi' ? 'ईमेल या मोबाइल नंबर' : 'Email or Phone Number'}
          </label>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:outline-none text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            {lang === 'hi' ? 'पासवर्ड' : 'Password'}
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:outline-none text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm disabled:opacity-60"
        >
          {loading ? 'Signing in...' : t(lang, 'login')}
        </button>
      </form>

      <div className="flex items-center justify-between text-xs font-medium text-slate-600 pt-2 border-t">
        <Link to="/forgot-password" className="text-emerald-700 hover:underline">
          {lang === 'hi' ? 'पासवर्ड भूल गए?' : 'Forgot Password?'}
        </Link>
        <Link to="/register" className="text-emerald-700 hover:underline">
          {lang === 'hi' ? 'नया खाता बनाएं' : 'Create Farmer Account'}
        </Link>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { lang, loginUser } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    district: 'Karnal',
    state: 'Haryana',
    cropInput: 'Wheat, Rice',
    season: 'Rabi',
    soilType: 'Alluvial Loam',
    landAcres: '3.5',
    language: lang,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const crops = form.cropInput
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          crops: crops.length ? crops : ['Wheat'],
          landAcres: Number(form.landAcres) || 2.5,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      loginUser(data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-emerald-700 text-white flex items-center justify-center">
          <UserPlus className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {lang === 'hi' ? 'नया किसान पंजीकरण' : 'Create Farmer Account'}
          </h1>
          <p className="text-xs text-slate-600">
            {lang === 'hi'
              ? 'आपका स्थान और फसल चुनने से AI सलाह अधिक सटीक बनती है।'
              : 'Your district, crops, and season personalize every AI answer.'}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g., Mahendra Singh"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="farmer@example.com"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number</label>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="98XXXXXXXX"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">District</label>
          <input
            value={form.district}
            onChange={(e) => setForm({ ...form, district: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
          <input
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Primary Crops (comma separated)
          </label>
          <input
            value={form.cropInput}
            onChange={(e) => setForm({ ...form, cropInput: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Current Season</label>
          <select
            value={form.season}
            onChange={(e) => setForm({ ...form, season: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="Rabi">Rabi (Winter)</option>
            <option value="Kharif">Kharif (Monsoon)</option>
            <option value="Zaid">Zaid (Summer)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Land Size (Acres)</label>
          <input
            type="number"
            step="0.5"
            value={form.landAcres}
            onChange={(e) => setForm({ ...form, landAcres: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-2 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm"
        >
          {loading ? 'Creating Account...' : t(lang, 'register')}
        </button>
      </form>

      <div className="text-center text-xs text-slate-600">
        Already registered?{' '}
        <Link to="/login" className="text-emerald-700 font-semibold hover:underline">
          Login here
        </Link>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const { lang } = useApp();
  const [identifier, setIdentifier] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset password');
      setMessage(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error resetting password');
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
          <KeyRound className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {lang === 'hi' ? 'पासवर्ड रीसेट' : 'Reset Password'}
          </h1>
          <p className="text-xs text-slate-600">
            Enter your registered email or mobile number to set a new password.
          </p>
        </div>
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {message}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleReset} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Registered Email or Phone
          </label>
          <input
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="farmer@krishisahayak.in"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
          <input
            type="password"
            required
            minLength={4}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm"
        >
          Update Password
        </button>
      </form>

      <div className="text-center text-xs">
        <Link to="/login" className="text-emerald-700 font-semibold hover:underline">
          Back to Login
        </Link>
      </div>
    </div>
  );
};

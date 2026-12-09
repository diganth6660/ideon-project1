import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Mail,
  Lock,
  Phone,
  User,
  ArrowRight,
  AlertCircle,
  KeyRound
} from 'lucide-react';
import api from '../lib/api';

export default function AuthModal() {
  const {
    showAuthModal,
    setShowAuthModal,
    setCurrentUser,
    courses,
    showToast
  } = useApp();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'forgot'

  // Registration Form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneCountryCode, setPhoneCountryCode] = useState('+91');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [course, setCourse] = useState(courses[0]?.name || 'Computer Science & Engineering');
  const [year, setYear] = useState('2nd Year');

  // Login Form
  const [loginCredential, setLoginCredential] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Forgot Password (Identity check -> Reset Token -> New Password)
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotUsername, setForgotUsername] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState('request'); // 'request' | 'confirm'

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!showAuthModal) return null;

  const resetAllForms = () => {
    setError('');
    setForgotStep('request');
    setResetToken('');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !phone.trim() || !username.trim() || !password) {
      setError('Please fill in all registration fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.auth.register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        phoneCountryCode,
        username: username.trim(),
        password,
        course,
        year
      });

      localStorage.setItem('ideon_jwt_token', res.token);
      localStorage.setItem('ideon_current_user_id', res.user.id);
      setCurrentUser(res.user);
      setShowAuthModal(false);
      resetAllForms();
      showToast(`Account created! Welcome to IDEON, ${res.user.name}.`);
    } catch (err) {
      setError(err.message || 'Registration failed. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!loginCredential.trim() || !loginPassword) {
      setError('Please enter your email/username and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.auth.login({
        credential: loginCredential.trim(),
        password: loginPassword
      });
      localStorage.setItem('ideon_jwt_token', res.token);
      localStorage.setItem('ideon_current_user_id', res.user.id);
      setCurrentUser(res.user);
      setShowAuthModal(false);
      resetAllForms();
      showToast(`Welcome back, ${res.user.name}!`);
    } catch (err) {
      setError(err.message || 'Invalid login credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotRequest = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim() || !forgotUsername.trim()) {
      setError('Please enter both your registered email and username.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.auth.forgotPassword({
        email: forgotEmail.trim(),
        username: forgotUsername.trim()
      });
      setResetToken(res.resetToken);
      setForgotStep('confirm');
      showToast('Account verified! Enter your new password.');
    } catch (err) {
      setError(err.message || 'Could not verify account details.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotConfirm = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await api.auth.resetPassword({
        resetToken,
        newPassword
      });
      showToast('Password updated! Please sign in.');
      setMode('signin');
      setForgotStep('request');
      setResetToken('');
      setNewPassword('');
    } catch (err) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full pl-9 pr-3 py-2 rounded-lg border border-[#E1E8ED] dark:border-[#38444D] bg-[#F5F8FA] dark:bg-[#192734] text-xs text-[#14171A] dark:text-[#F5F8FA] placeholder-[#657786] dark:placeholder-[#8899A6] focus:outline-none focus:border-[#1DA1F2] focus:ring-1 focus:ring-[#1DA1F2]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-md bg-white dark:bg-[#15202B] border border-[#E1E8ED] dark:border-[#38444D] rounded-2xl p-6 space-y-5 shadow-2xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E1E8ED] dark:border-[#38444D]">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-full bg-[#1DA1F2] text-white flex items-center justify-center font-black text-base shadow-xs">
              I
            </div>
            <div>
              <h3 className="font-bold text-base text-[#14171A] dark:text-white">
                IDEON AIET
              </h3>
              <p className="text-[11px] text-[#657786] dark:text-[#8899A6]">
                Alva&apos;s Student Innovation Network
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setShowAuthModal(false);
              resetAllForms();
            }}
            className="p-1.5 rounded-full text-[#657786] hover:bg-[#E8F5FE] hover:text-[#1DA1F2] dark:hover:bg-[#192734] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex border-b border-[#E1E8ED] dark:border-[#38444D] space-x-6 text-xs font-bold">
          <button
            onClick={() => { setMode('signin'); resetAllForms(); }}
            className={`pb-2.5 transition-colors ${
              mode === 'signin'
                ? 'text-[#1DA1F2] border-b-2 border-[#1DA1F2]'
                : 'text-[#657786] dark:text-[#8899A6] hover:text-[#14171A] dark:hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setMode('signup'); resetAllForms(); }}
            className={`pb-2.5 transition-colors ${
              mode === 'signup'
                ? 'text-[#1DA1F2] border-b-2 border-[#1DA1F2]'
                : 'text-[#657786] dark:text-[#8899A6] hover:text-[#14171A] dark:hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center space-x-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* MODE 1: SIGN IN */}
        {mode === 'signin' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#14171A] dark:text-[#E1E8ED] mb-1">
                Email or Username
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-2.5 text-[#657786]" />
                <input
                  type="text"
                  value={loginCredential}
                  onChange={(e) => setLoginCredential(e.target.value)}
                  placeholder="student@aiet.org.in or username"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[#14171A] dark:text-[#E1E8ED]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setError(''); }}
                  className="text-[11px] font-medium text-[#1DA1F2] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-2.5 text-[#657786]" />
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-xs shadow-xs transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <span>{loading ? 'Signing in...' : 'Log in'}</span>
              <ArrowRight size={14} />
            </button>

            <div className="pt-1 text-center text-xs text-[#657786] dark:text-[#8899A6]">
              New to IDEON AIET?{' '}
              <button
                type="button"
                onClick={() => { setMode('signup'); resetAllForms(); }}
                className="font-bold text-[#1DA1F2] hover:underline"
              >
                Sign up
              </button>
            </div>
          </form>
        )}

        {/* MODE 2: STUDENT REGISTRATION */}
        {mode === 'signup' && (
          <form onSubmit={handleRegister} className="space-y-3 max-h-[62vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#14171A] dark:text-[#E1E8ED] mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-2.5 text-[#657786]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aditi Rao"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14171A] dark:text-[#E1E8ED] mb-1">
                  Username *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-xs text-[#657786]">@</span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    placeholder="aditi_aiml"
                    className="w-full pl-7 pr-3 py-2 rounded-lg border border-[#E1E8ED] dark:border-[#38444D] bg-[#F5F8FA] dark:bg-[#192734] text-xs text-[#14171A] dark:text-[#F5F8FA] placeholder-[#657786] focus:outline-none focus:border-[#1DA1F2]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14171A] dark:text-[#E1E8ED] mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-2.5 text-[#657786]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@gmail.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14171A] dark:text-[#E1E8ED] mb-1">
                Mobile Number *
              </label>
              <div className="flex space-x-2">
                <select
                  value={phoneCountryCode}
                  onChange={(e) => setPhoneCountryCode(e.target.value)}
                  className="px-2.5 py-2 rounded-lg border border-[#E1E8ED] dark:border-[#38444D] bg-[#F5F8FA] dark:bg-[#192734] text-xs font-medium text-[#14171A] dark:text-[#F5F8FA] focus:outline-none focus:border-[#1DA1F2]"
                >
                  <option value="+91">+91 (IN)</option>
                  <option value="+1">+1 (US)</option>
                  <option value="+44">+44 (UK)</option>
                  <option value="+971">+971 (UAE)</option>
                </select>
                <div className="relative flex-1">
                  <Phone size={15} className="absolute left-3 top-2.5 text-[#657786]" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9845012345"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14171A] dark:text-[#E1E8ED] mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-2.5 text-[#657786]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#14171A] dark:text-[#E1E8ED] mb-1">
                  AIET Program *
                </label>
                <select
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-[#E1E8ED] dark:border-[#38444D] bg-[#F5F8FA] dark:bg-[#192734] text-xs text-[#14171A] dark:text-[#F5F8FA] focus:outline-none focus:border-[#1DA1F2] truncate"
                >
                  {courses.map((c) => (
                    <option key={c.id || c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14171A] dark:text-[#E1E8ED] mb-1">
                  Academic Year *
                </label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-[#E1E8ED] dark:border-[#38444D] bg-[#F5F8FA] dark:bg-[#192734] text-xs text-[#14171A] dark:text-[#F5F8FA] focus:outline-none focus:border-[#1DA1F2]"
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="Postgraduate">Postgraduate</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-xs shadow-xs transition-colors disabled:opacity-50 flex items-center justify-center space-x-2 mt-2"
            >
              <span>{loading ? 'Creating Account...' : 'Create Student Account'}</span>
              <ArrowRight size={14} />
            </button>
          </form>
        )}

        {/* MODE 3: FORGOT PASSWORD */}
        {mode === 'forgot' && (
          <div className="space-y-4">
            {forgotStep === 'request' ? (
              <form onSubmit={handleForgotRequest} className="space-y-3">
                <p className="text-xs text-[#657786] dark:text-[#8899A6]">
                  Verify your registered email and username to set a new password.
                </p>
                <div>
                  <label className="block text-xs font-semibold text-[#14171A] dark:text-[#E1E8ED] mb-1">
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-2.5 text-[#657786]" />
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="student@gmail.com"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14171A] dark:text-[#E1E8ED] mb-1">
                    Registered Username
                  </label>
                  <div className="relative">
                    <User size={15} className="absolute left-3 top-2.5 text-[#657786]" />
                    <input
                      type="text"
                      required
                      value={forgotUsername}
                      onChange={(e) => setForgotUsername(e.target.value)}
                      placeholder="your_username"
                      className={inputClass}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-xs disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify & Continue'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleForgotConfirm} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14171A] dark:text-[#E1E8ED] mb-1">
                    New Password
                  </label>
                  <div className="relative">
                    <KeyRound size={15} className="absolute left-3 top-2.5 text-[#657786]" />
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className={inputClass}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-full bg-[#1DA1F2] hover:bg-[#1A91DA] text-white font-bold text-xs disabled:opacity-50"
                >
                  {loading ? 'Updating Password...' : 'Reset Password'}
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => { setMode('signin'); setForgotStep('request'); setError(''); }}
              className="w-full text-center text-xs font-medium text-[#1DA1F2] hover:underline"
            >
              ← Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

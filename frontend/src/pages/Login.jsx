import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import UmarLogo from '../components/UmarLogo';

export default function Login() {
  const { t } = useTranslation();
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/', { replace: true });
    } catch (err) {
      if (!navigator.onLine) {
        setError('Device is offline. Please enter the username used during your last online login.');
      } else {
        setError(err.response?.data?.error || t('auth.invalid_credentials'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#04120B] via-[#062115] to-[#0B2E1E] p-4 font-sans">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#081E14] p-8 shadow-2xl border-2 border-[#D4AF37]/40"
      >
        <div className="flex justify-center mb-4">
          <UmarLogo size="lg" showText={false} />
        </div>
        <h1 className="mb-1 text-2xl font-black text-[#062115] dark:text-[#F5E18E] text-center tracking-tight">
          UMAR FURNITURE
        </h1>
        <p className="text-[11px] font-bold tracking-[0.2em] text-[#B8860B] dark:text-[#D4AF37] uppercase text-center mb-1">
          MANUFACTURING
        </p>
        <p className="text-xs text-[#4A6356] dark:text-[#A9BDB2] text-center mb-6">
          Kundrathur, Chennai - 600069 • POS & Inventory
        </p>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-300 border border-red-200 dark:border-red-900 font-medium">
            {error}
          </div>
        )}

        <div className="space-y-4 text-xs">
          <div>
            <label className="mb-1.5 block font-semibold text-[#1C2736] dark:text-[#F1F5F9]">
              {t('auth.username')}
            </label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-[#F4F7FB] dark:bg-[#0B131E] text-[#1C2736] dark:text-[#F1F5F9] px-3.5 py-2.5 focus:ring-2 focus:ring-[#0A4174]/30 focus:border-[#0A4174] focus:outline-none transition-colors"
              autoFocus
            />
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-[#1C2736] dark:text-[#F1F5F9]">
              {t('auth.password')}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#DCE5EF] dark:border-[#22354B] bg-[#F4F7FB] dark:bg-[#0B131E] text-[#1C2736] dark:text-[#F1F5F9] pl-3.5 pr-10 py-2.5 focus:ring-2 focus:ring-[#0A4174]/30 focus:border-[#0A4174] focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A6B82] hover:text-[#0A4174] dark:hover:text-[#4A8CD2] p-1 transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#0A4174] hover:bg-[#062E52] dark:bg-[#4A8CD2] dark:hover:bg-[#6BA3E0] py-3 font-bold text-white dark:text-[#0B131E] shadow-md transition-colors disabled:opacity-50 mt-3 text-sm"
          >
            {loading ? 'Signing in...' : t('auth.login')}
          </button>
        </div>

        <div className="mt-6 pt-4 border-t border-[#DCE5EF] dark:border-[#22354B] text-center text-xs text-[#5A6B82] dark:text-[#94A3B8] bg-[#F4F7FB] dark:bg-[#0B131E] p-3 rounded-xl border">
          Default: <span className="font-mono font-semibold text-[#0A4174] dark:text-[#4A8CD2]">admin</span> / <span className="font-mono font-semibold text-[#0A4174] dark:text-[#4A8CD2]">Admin@123</span>
        </div>
      </form>
    </div>
  );
}

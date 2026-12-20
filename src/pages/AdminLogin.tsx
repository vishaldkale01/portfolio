import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { useAdmin } from '../context/AdminContext';
import { Button } from '../components/Button';

export function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [activeTab, setActiveTab] = useState<'password' | 'otp'>('password');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const { login, sendOTP, verifyOTP, isAuthenticated } = useAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin/dashboard');
    }
  }, [isAuthenticated, navigate]);

  // Reset error when switching tabs
  useEffect(() => {
    setError(null);
  }, [activeTab]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login(email, password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOTP = async () => {
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      await sendOTP(email);
      setOtpSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await verifyOTP(email, otp);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user"><div className="min-h-[calc(100dvh-4rem)] bg-canvas flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="rounded-xl border border-line bg-surface p-5 sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight text-ink mb-6">
            Admin login
          </h1>

          {/* Tabs */}
          <div className="flex mb-6 bg-canvas p-1 rounded-lg border border-line">
            <button
              type="button" aria-pressed={activeTab === 'password'} onClick={() => setActiveTab('password')}
              className={`flex-1 min-h-[44px] px-2 py-2 text-sm font-medium rounded-md transition-all duration-200 ${activeTab === 'password'
                ? 'bg-surface-raised text-action-text underline underline-offset-4'
                : 'text-ink-muted hover:text-ink'
                }`}
            >
              Password Login
            </button>
            <button
              type="button" aria-pressed={activeTab === 'otp'} onClick={() => setActiveTab('otp')}
              className={`flex-1 min-h-[44px] px-2 py-2 text-sm font-medium rounded-md transition-all duration-200 ${activeTab === 'otp'
                ? 'bg-surface-raised text-action-text underline underline-offset-4'
                : 'text-ink-muted hover:text-ink'
                }`}
            >
              OTP Login
            </button>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 bg-surface border border-status-danger text-status-danger p-4 rounded-lg text-sm"
                role="alert"
                aria-live="assertive"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {activeTab === 'password' ? (
              <motion.form
                key="password-form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handlePasswordLogin}
                className="space-y-6"
              >
                <div>
                  <label htmlFor="admin-email-password" className={`block text-sm font-medium text-ink mb-1`}>
                    Email
                  </label>
                  <input
                    id="admin-email-password" autoComplete="username"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="admin-password" className={`block text-sm font-medium text-ink mb-1`}>
                    Password
                  </label>
                  <input
                    id="admin-password" autoComplete="current-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  isLoading={isLoading}
                  loadingText="Logging in..."
                  className="w-full"
                >
                  Log In
                </Button>
              </motion.form>
            ) : (
              <motion.form
                key="otp-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleVerifyOTP}
                className="space-y-6"
              >
                <div>
                  <label htmlFor="admin-email-otp" className={`block text-sm font-medium text-ink mb-1`}>
                    Email
                  </label>
                  <input
                    id="admin-email-otp" autoComplete="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action`}
                    required
                    disabled={otpSent}
                  />
                </div>

                {otpSent && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                  >
                    <label htmlFor="admin-otp" className={`block text-sm font-medium text-ink mb-1`}>
                      Enter OTP
                    </label>
                    <p className={`text-xs text-ink mb-3`}>
                      We've sent a 6-digit code to {email}
                    </p>
                    <input
                      id="admin-otp" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}"
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className={`w-full p-3 bg-canvas text-ink border border-line-strong rounded-lg focus:border-action tracking-[0.5em] text-center font-mono text-lg`}
                      required
                      placeholder="000000"
                      autoFocus
                    />
                  </motion.div>
                )}

                {!otpSent ? (
                  <Button
                    type="button"
                    onClick={handleSendOTP}
                    isLoading={isLoading}
                    loadingText="Sending OTP..."
                    className="w-full"
                  >
                    Send OTP
                  </Button>
                ) : (
                  <div className="flex flex-col space-y-3">
                    <Button
                      type="submit"
                      isLoading={isLoading}
                      loadingText="Verifying..."
                      className="w-full"
                    >
                      Verify & Login
                    </Button>
                    <button
                      type="button"
                      onClick={() => setOtpSent(false)}
                      className="text-sm text-action-text hover:underline"
                    >
                      Change Email / Resend
                    </button>
                  </div>
                )}
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div></MotionConfig>
  );
}

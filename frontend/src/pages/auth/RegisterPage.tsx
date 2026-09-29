import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, LifeBuoy } from 'lucide-react';
import { useAuth, useToast } from '../../hooks';
import loginIllustration from '../../assets/login.svg';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { success, error, warning } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: typeof validationErrors = {};

    if (!name.trim() || name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!password || password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }
    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      success(`Welcome to SupportDesk, ${user.name}!`);
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed. Please try again.';
      error(msg, 'Registration Error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialClick = (provider: string) => {
    warning(`${provider} sign-up is not implemented yet. Please create an account using your email.`, 'Not Implemented');
  };

  return (
    <div className="h-screen w-screen overflow-y-auto md:overflow-hidden bg-white flex items-center justify-center px-6 sm:px-10 lg:px-16 py-4 select-none">
      {/* Clean Borderless Grid Container */}
      <div className="w-full max-w-6xl flex flex-col md:flex-row items-center justify-between gap-8 lg:gap-16 my-auto">
        
        {/* Mobile View: Arch with Illustration on Top */}
        <div className="md:hidden flex flex-col items-center justify-center w-full pt-2">
          {/* Brand mark */}
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm">
              <LifeBuoy className="w-4 h-4 text-emerald-400" />
            </div>
            <span className="text-sm font-black tracking-wider text-slate-900 uppercase">
              SupportDesk
            </span>
          </div>
          <div className="relative w-52 h-44 bg-gradient-to-b from-[#e8f5ed] to-[#d5ecde] rounded-t-full rounded-b-2xl flex items-end justify-center p-3 overflow-hidden">
            <img
              src={loginIllustration}
              alt="Support Desk Illustration"
              className="w-44 object-contain drop-shadow-md"
            />
          </div>
        </div>

        {/* Left Section: Registration Form */}
        <div className="w-full md:w-1/2 max-w-lg flex flex-col justify-center">
          {/* Brand header on desktop */}
          <div className="hidden md:flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm">
              <LifeBuoy className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="text-sm font-black tracking-wider text-slate-900 uppercase">
              SupportDesk
            </span>
          </div>

          <div className="mb-4 sm:mb-5 text-center md:text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
              Create Account
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              Join Support Desk Platform to get instant customer support
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="block text-xs sm:text-sm font-bold text-slate-700">
                Full Name
              </label>
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (validationErrors.name) setValidationErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  className={`w-full pl-11 pr-4 py-2.5 sm:py-3 text-sm sm:text-base rounded-2xl border bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 transition-all shadow-xs ${
                    validationErrors.name
                      ? 'border-rose-400 text-rose-900 focus:ring-rose-200 focus:border-rose-500'
                      : 'border-slate-200 placeholder-slate-400 text-slate-900 focus:ring-emerald-500/15 focus:border-slate-900'
                  }`}
                  required
                />
              </div>
              {validationErrors.name && (
                <p className="text-[11px] text-rose-600 font-medium pl-2">{validationErrors.name}</p>
              )}
            </div>

            {/* Email Address */}
            <div className="space-y-1">
              <label className="block text-xs sm:text-sm font-bold text-slate-700">
                Email
              </label>
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  placeholder="email@gmail.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (validationErrors.email) setValidationErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  className={`w-full pl-11 pr-4 py-2.5 sm:py-3 text-sm sm:text-base rounded-2xl border bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 transition-all shadow-xs ${
                    validationErrors.email
                      ? 'border-rose-400 text-rose-900 focus:ring-rose-200 focus:border-rose-500'
                      : 'border-slate-200 placeholder-slate-400 text-slate-900 focus:ring-emerald-500/15 focus:border-slate-900'
                  }`}
                  autoComplete="email"
                  required
                />
              </div>
              {validationErrors.email && (
                <p className="text-[11px] text-rose-600 font-medium pl-2">{validationErrors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="block text-xs sm:text-sm font-bold text-slate-700">
                Password
              </label>
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (validationErrors.password) setValidationErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  className={`w-full pl-11 pr-11 py-2.5 sm:py-3 text-sm sm:text-base rounded-2xl border bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 transition-all shadow-xs ${
                    validationErrors.password
                      ? 'border-rose-400 text-rose-900 focus:ring-rose-200 focus:border-rose-500'
                      : 'border-slate-200 placeholder-slate-400 text-slate-900 focus:ring-emerald-500/15 focus:border-slate-900'
                  }`}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-slate-400 hover:text-slate-700 p-1 focus:outline-none cursor-pointer transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {validationErrors.password && (
                <p className="text-[11px] text-rose-600 font-medium pl-2">{validationErrors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <label className="block text-xs sm:text-sm font-bold text-slate-700">
                Confirm Password
              </label>
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (validationErrors.confirmPassword) {
                      setValidationErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                    }
                  }}
                  className={`w-full pl-11 pr-4 py-2.5 sm:py-3 text-sm sm:text-base rounded-2xl border bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 transition-all shadow-xs ${
                    validationErrors.confirmPassword
                      ? 'border-rose-400 text-rose-900 focus:ring-rose-200 focus:border-rose-500'
                      : 'border-slate-200 placeholder-slate-400 text-slate-900 focus:ring-emerald-500/15 focus:border-slate-900'
                  }`}
                  autoComplete="new-password"
                  required
                />
              </div>
              {validationErrors.confirmPassword && (
                <p className="text-[11px] text-rose-600 font-medium pl-2">{validationErrors.confirmPassword}</p>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 sm:py-4 px-6 rounded-full bg-slate-900 hover:bg-black active:scale-[0.99] text-white font-bold text-base tracking-wide shadow-lg shadow-slate-900/15 hover:shadow-xl hover:shadow-slate-900/25 transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  'Sign Up'
                )}
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="relative my-3 flex items-center justify-center">
            <div className="border-t border-slate-200 w-full absolute" />
            <span className="bg-white px-4 text-xs font-semibold text-slate-400 relative z-10">
              - or -
            </span>
          </div>

          {/* Social Sign-in Icons */}
          <div className="flex items-center justify-center gap-4">
            {/* Google */}
            <button
              type="button"
              onClick={() => handleSocialClick('Google')}
              className="w-11 h-11 rounded-full bg-white border border-slate-200 hover:border-slate-300 flex items-center justify-center shadow-xs hover:shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
              title="Sign up with Google"
              aria-label="Sign up with Google"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.15z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.16 0 9.93 0 12s.45 3.84 1.24 5.42l4.04-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
            </button>

            {/* Facebook */}
            <button
              type="button"
              onClick={() => handleSocialClick('Facebook')}
              className="w-11 h-11 rounded-full bg-white border border-slate-200 hover:border-slate-300 flex items-center justify-center shadow-xs hover:shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
              title="Sign up with Facebook"
              aria-label="Sign up with Facebook"
            >
              <svg className="w-5 h-5 fill-[#1877F2]" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </button>

            {/* Apple */}
            <button
              type="button"
              onClick={() => handleSocialClick('Apple')}
              className="w-11 h-11 rounded-full bg-white border border-slate-200 hover:border-slate-300 flex items-center justify-center shadow-xs hover:shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
              title="Sign up with Apple"
              aria-label="Sign up with Apple"
            >
              <svg className="w-5 h-5 fill-slate-900" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.17c.6-1.04.99-2.08.88-3.17-1 .04-2.18.67-2.84 1.44-.58.67-1.1 1.73-.96 2.76 1.13.09 2.29-.56 2.92-1.03z" />
              </svg>
            </button>
          </div>

          {/* Already have an account link */}
          <div className="mt-4 text-center">
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-slate-900 hover:text-emerald-700 underline underline-offset-4 decoration-2 decoration-emerald-500 ml-1 transition-colors"
              >
                Login
              </Link>
            </p>
          </div>
        </div>

        {/* Right Section: Proportioned Arched Illustration Frame (Desktop & Tablet) */}
        <div className="hidden md:flex w-full md:w-1/2 items-center justify-center">
          <div className="relative w-[360px] lg:w-[440px] h-[440px] lg:h-[490px] max-h-[72vh] bg-gradient-to-b from-[#e8f5ed] to-[#d5ecde] rounded-t-[220px] rounded-b-[40px] flex items-end justify-center p-6 overflow-hidden group">
            <div className="absolute top-12 w-60 h-60 bg-white/60 rounded-full blur-3xl pointer-events-none" />
            <img
              src={loginIllustration}
              alt="Support Desk Portal Illustration"
              className="w-full max-w-[400px] max-h-[58vh] object-contain drop-shadow-xl z-10 transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>

      </div>
    </div>
  );
};

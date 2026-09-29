import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LifeBuoy } from 'lucide-react';
import { useAuth, useToast } from '../../hooks';
import loginIllustration from '../../assets/login.svg';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { success, error, info, warning } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Return to previous page if redirected
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    try {
      const user = await login({ email, password });
      success(`Welcome back, ${user.name}!`);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid email or password';
      error(msg, 'Login Failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    info('Password reset instructions will be sent to your registered email.', 'Password Reset');
  };

  const handleSocialClick = (provider: string) => {
    warning(`${provider} sign-in is not implemented yet. Please use email and password.`, 'Not Implemented');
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

        {/* Left Section: Login Form */}
        <div className="w-full md:w-1/2 max-w-lg flex flex-col justify-center">
          {/* Brand header on desktop */}
          <div className="hidden md:flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm">
              <LifeBuoy className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="text-sm font-black tracking-wider text-slate-900 uppercase">
              SupportDesk
            </span>
          </div>

          <div className="mb-5 sm:mb-6 text-center md:text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
              Welcome Back!!
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1.5">
              Log in to manage tickets and access your support portal
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-slate-700">
                Email
              </label>
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  placeholder="email@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 sm:py-3.5 text-sm sm:text-base rounded-2xl border border-slate-200 placeholder-slate-400 text-slate-900 bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-slate-900 transition-all shadow-xs"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="block text-xs sm:text-sm font-bold text-slate-700">
                Password
              </label>
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-3 sm:py-3.5 text-sm sm:text-base rounded-2xl border border-slate-200 placeholder-slate-400 text-slate-900 bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-slate-900 transition-all shadow-xs"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-slate-400 hover:text-slate-700 p-1 focus:outline-none cursor-pointer transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {/* Forgot Password link */}
              <div className="flex justify-end pt-0.5">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
            </div>

            {/* Login Button */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 sm:py-4 px-6 rounded-full bg-slate-900 hover:bg-black active:scale-[0.99] text-white font-bold text-base tracking-wide shadow-lg shadow-slate-900/15 hover:shadow-xl hover:shadow-slate-900/25 transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Logging in...</span>
                  </>
                ) : (
                  'Login'
                )}
              </button>
            </div>
          </form>

          {/* Divider */}
          <div className="relative my-4 flex items-center justify-center">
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
              title="Sign in with Google"
              aria-label="Sign in with Google"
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
              title="Sign in with Facebook"
              aria-label="Sign in with Facebook"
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
              title="Sign in with Apple"
              aria-label="Sign in with Apple"
            >
              <svg className="w-5 h-5 fill-slate-900" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.17c.6-1.04.99-2.08.88-3.17-1 .04-2.18.67-2.84 1.44-.58.67-1.1 1.73-.96 2.76 1.13.09 2.29-.56 2.92-1.03z" />
              </svg>
            </button>
          </div>

          {/* Sign Up Link */}
          <div className="mt-4 text-center">
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-bold text-slate-900 hover:text-emerald-700 underline underline-offset-4 decoration-2 decoration-emerald-500 ml-1 transition-colors"
              >
                Sign up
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

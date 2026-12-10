import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  User as UserIcon,
  Shield,
  Key,
  CheckCircle2,
  Mail,
  Calendar,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  Sparkles,
  Headphones,
  Check,
  Camera,
  Trash2,
} from 'lucide-react';
import { useAuth, useToast } from '../../hooks';
import { Button, Input } from '../../components/common';
import { formatDate } from '../../utils';

export const ProfilePage: React.FC = () => {
  const {
    user,
    updateProfile,
    sendEmailVerification,
    verifyEmail,
    requestEmailChange,
    isCustomer,
    isSupport,
    isAdmin,
  } = useAuth();
  const { success, error } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile Information State
  const [name, setName] = useState(user?.name || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [emailToChange, setEmailToChange] = useState('');
  const [emailChangePassword, setEmailChangePassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isChangingEmail, setIsChangingEmail] = useState(false);
  const [isSendingVerification, setIsSendingVerification] = useState(false);
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  const [clock, setClock] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const resendSeconds = user?.email_verification_sent_at
    ? clock === 0
      ? 60
      : Math.max(
          0,
          60 - Math.floor((clock - new Date(user.email_verification_sent_at).getTime()) / 1000),
        )
    : 0;

  // Security / Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      error('Please select an image file (PNG, JPG, WEBP).');
      return;
    }

    // Limit to 2MB to keep payload reasonable
    if (file.size > 2 * 1024 * 1024) {
      error('Image size must be less than 2MB.');
      return;
    }

    setIsUploadingPhoto(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Data = reader.result as string;
        await updateProfile({ avatar_url: base64Data });
        success('Profile photo updated successfully!');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to upload photo';
        error(msg);
      } finally {
        setIsUploadingPhoto(false);
      }
    };
    reader.onerror = () => {
      error('Failed to read image file.');
      setIsUploadingPhoto(false);
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = async () => {
    setIsUploadingPhoto(true);
    try {
      await updateProfile({ avatar_url: '' });
      success('Profile photo removed.');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to remove photo';
      error(msg);
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      error('Display name cannot be empty.');
      return;
    }
    if (name.trim() === user?.name) {
      error('Please enter a different name to update.');
      return;
    }

    setIsUpdatingProfile(true);
    try {
      await updateProfile({ name: name.trim() });
      success('Profile name updated successfully!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update name';
      error(msg);
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      error('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      error('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      error('New password and confirmation do not match.');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await updateProfile({
        current_password: currentPassword,
        new_password: newPassword,
      });
      success('Password updated successfully! Keep your new credentials safe.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update password';
      error(msg);
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSendVerification = async () => {
    setIsSendingVerification(true);
    try {
      const result = await sendEmailVerification();
      success(result.message);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to send verification code');
    } finally {
      setIsSendingVerification(false);
    }
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(verificationCode)) {
      error('Enter the 6-digit code from your email.');
      return;
    }
    setIsVerifyingEmail(true);
    try {
      await verifyEmail(verificationCode);
      setVerificationCode('');
      success('Email address verified successfully.');
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Email verification failed');
    } finally {
      setIsVerifyingEmail(false);
    }
  };

  const handleEmailChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsChangingEmail(true);
    try {
      const result = await requestEmailChange(emailToChange.trim(), emailChangePassword);
      setEmailToChange('');
      setEmailChangePassword('');
      success(result.message);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to request email change');
    } finally {
      setIsChangingEmail(false);
    }
  };

  const getRoleBadge = () => {
    if (isAdmin) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
          <Shield className="w-3 h-3" /> System Administrator
        </span>
      );
    }
    if (isSupport) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
          <Headphones className="w-3 h-3" /> Support Specialist
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${
        user?.email_verified
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
          : 'bg-amber-50 text-amber-700 border-amber-200'
      }`}>
        <UserIcon className="w-3 h-3" /> {user?.email_verified ? 'Verified Customer' : 'Email Not Verified'}
      </span>
    );
  };

  return (
    <div className="w-full min-w-0 space-y-8 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors group mb-3"
          >
            <div className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center group-hover:bg-slate-50">
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            </div>
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight">
            Account & Profile Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
            Manage your personal credentials, workspace security, and role permissions.
          </p>
        </div>

        <div>{getRoleBadge()}</div>
      </div>

      {/* Main Grid: Left Settings Cards, Right Role & Security Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-8">
          {/* 1. Personal Information Card */}
          <div className="bg-white rounded-[32px] border border-slate-100 p-6 sm:p-8 shadow-xs">
            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/png,image/jpeg,image/webp,image/jpg"
              className="hidden"
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-5">
                <div className="relative group shrink-0">
                  <div className="w-20 h-20 rounded-3xl bg-slate-900 text-white flex items-center justify-center font-extrabold text-2xl shadow-sm overflow-hidden border-2 border-slate-100">
                    {user?.avatar_url ? (
                      <img
                        src={user.avatar_url}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{user?.name ? user.name.charAt(0).toUpperCase() : 'U'}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingPhoto}
                    className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-md hover:bg-slate-800 transition-transform hover:scale-110 cursor-pointer"
                    title="Upload new photo"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">{user?.name}</h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <Mail className="w-3.5 h-3.5" /> {user?.email}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Allowed formats: PNG, JPG, WEBP (Max 2MB)
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingPhoto}
                  className="px-4 py-2 rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5 text-slate-500" />
                  <span>{isUploadingPhoto ? 'Uploading...' : 'Change Photo'}</span>
                </button>

                {user?.avatar_url && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    disabled={isUploadingPhoto}
                    className="p-2 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Remove Photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <form onSubmit={handleUpdateName} className="mt-6 space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Full Display Name
                </label>
                <Input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Email Address (Primary Account)
                </label>
                <div className="relative">
                  <Input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="bg-slate-50 text-slate-500 cursor-not-allowed border-dashed"
                  />
                  {user?.email_verified ? (
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] font-bold text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  ) : (
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] font-bold text-amber-700 flex items-center gap-1 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                      Not verified
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  {user?.email_verified
                    ? 'Your current email remains active until a replacement address is verified.'
                    : 'Verify this address to create support tickets and reply to conversations.'}
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  disabled={isUpdatingProfile || name.trim() === user?.name}
                  className="rounded-full px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  {isUpdatingProfile ? 'Saving...' : 'Save Profile Changes'}
                </Button>
              </div>
            </form>

            {user?.pending_email && (
              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                Email change pending for <strong>{user.pending_email}</strong>. Your current
                address remains active until the new one is verified.
              </div>
            )}

            {(!user?.email_verified || user?.pending_email) && (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {user?.pending_email ? 'Confirm your new email' : 'Verify your email'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Enter the 6-digit code sent to {user?.pending_email || user?.email}. Codes
                    expire after 10 minutes.
                  </p>
                </div>
                <form onSubmit={handleVerifyEmail} className="flex flex-col sm:flex-row gap-3">
                  <Input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(event) =>
                      setVerificationCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    placeholder="6-digit code"
                    aria-label="Email verification code"
                  />
                  <Button
                    type="submit"
                    disabled={isVerifyingEmail || verificationCode.length !== 6}
                    className="rounded-full px-5 bg-slate-900 text-white text-xs font-bold"
                  >
                    {isVerifyingEmail ? 'Verifying...' : 'Verify email'}
                  </Button>
                  <Button
                    type="button"
                    onClick={handleSendVerification}
                    disabled={isSendingVerification || resendSeconds > 0}
                    className="rounded-full px-5 border border-slate-300 text-slate-700 text-xs font-bold"
                  >
                    {isSendingVerification
                      ? 'Sending...'
                      : resendSeconds > 0
                        ? `Resend in ${resendSeconds}s`
                        : 'Resend code'}
                  </Button>
                </form>
              </div>
            )}

            <form onSubmit={handleEmailChange} className="mt-6 pt-6 border-t border-slate-100 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Change email address</h3>
                <p className="text-xs text-slate-500 mt-1">
                  We will keep your current email active until you verify the replacement.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  type="email"
                  value={emailToChange}
                  onChange={(event) => setEmailToChange(event.target.value)}
                  placeholder="New email address"
                  autoComplete="email"
                  required
                />
                <Input
                  type="password"
                  value={emailChangePassword}
                  onChange={(event) => setEmailChangePassword(event.target.value)}
                  placeholder="Current password"
                  autoComplete="current-password"
                  required
                />
              </div>
              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={isChangingEmail || !emailToChange.trim() || !emailChangePassword}
                  className="rounded-full px-6 bg-slate-900 text-white text-xs font-bold"
                >
                  {isChangingEmail ? 'Sending code...' : 'Send verification code'}
                </Button>
              </div>
            </form>
          </div>

          {/* 2. Security & Password Card */}
          <div className="bg-white rounded-[32px] border border-slate-100 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 pb-6 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Password & Security
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ensure your account is protected with a strong, distinct password.
                </p>
              </div>
            </div>

            <form onSubmit={handleUpdatePassword} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Current Password
                </label>
                <div className="relative">
                  <Input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Confirm New Password
                  </label>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-type new password"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <Button
                  type="submit"
                  disabled={isUpdatingPassword || !currentPassword || !newPassword}
                  className="rounded-full px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column (1 Col) - Overview & Role Privileges */}
        <div className="space-y-6">
          {/* Account Summary Card */}
          <div className="bg-[#e8f5ed] border border-[#d5ecde] rounded-[32px] p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">Account Status</h4>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              {!user?.email_verified
                ? 'Verify your email to create support tickets and reply to conversations.'
                : user?.pending_email
                  ? `Your current email is verified. Confirm ${user.pending_email} to switch your account email.`
                  : 'Your account is active and your email address is verified.'}
            </p>

            <div className="space-y-2 pt-2 border-t border-[#d5ecde]/70 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" /> Joined Platform:
                </span>
                <span className="font-bold text-slate-900">
                  {user?.created_at ? formatDate(user.created_at) : 'Active'}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-slate-500" /> Auth Token:
                </span>
                <span className="font-bold text-emerald-800">HttpOnly Cookie</span>
              </div>
            </div>
          </div>

          {/* Role Privileges Card */}
          <div className="bg-white rounded-[32px] border border-slate-100 p-6 shadow-xs space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Role Privileges ({user?.role_name})
            </h4>

            <ul className="space-y-2.5 text-xs text-slate-600">
              {isCustomer && (
                <>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Create and manage personal support tickets</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Reply in real-time conversation threads</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Browse and search public Knowledge Base articles</span>
                  </li>
                </>
              )}

              {isSupport && (
                <>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>Triage, prioritize, and re-assign all tickets</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>Generate AI ticket summaries & draft replies</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>Publish & update Knowledge Base articles</span>
                  </li>
                </>
              )}

              {isAdmin && (
                <>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                    <span>Full root access across tickets, articles & users</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                    <span>Trigger AI diagnostics and batch analysis</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                    <span>Delete articles and manage platform lookups</span>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

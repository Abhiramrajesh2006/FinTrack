import React, { useState } from 'react';
import { Lock, Palette, Shield, User, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CURRENCY_OPTIONS } from '../utils/constants';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export default function SettingsPage() {
  const { user, updateUserPreferences, changeUserPassword, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [prefs, setPrefs] = useState({
    currency_preference: user?.currency_preference || 'INR',
    theme_preference: user?.theme_preference || 'light',
  });
  const [saving, setSaving] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (profile.full_name.trim().length < 2) {
      showToast('Full name must be at least 2 characters.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateUserPreferences({ full_name: profile.full_name.trim() });
      showToast('Profile updated.');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword || passwords.newPassword.length < 8) {
      showToast('New password must be at least 8 characters.', 'error');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSaving(true);
    try {
      await changeUserPassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated securely.');
    } catch (err) {
      showToast(err.message || 'Could not update password.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePreferencesSave = async (nextPrefs) => {
    const prev = prefs;
    setPrefs(nextPrefs);
    try {
      await updateUserPreferences(nextPrefs);
      showToast('Preferences saved.');
    } catch (err) {
      setPrefs(prev);
      showToast(err.message || 'Could not save preferences.', 'error');
    }
  };

  const handleSignOut = () => {
    logout();
    showToast('Signed out.', 'info');
    navigate('/login');
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Profile Management */}
      <section className="ft-card p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <User className="w-5 h-5 text-[#16A779]" />
          <div>
            <h2 className="text-base font-bold text-[#142B45] dark:text-white">
              Profile Management
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Update your account display details
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="ft-label">Full Name</label>
            <input
              type="text"
              className="ft-input"
              value={profile.full_name}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
            />
          </div>
          <div>
            <label className="ft-label">Email Address</label>
            <input type="email" className="ft-input opacity-75" value={profile.email} disabled />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" className="ft-btn-primary">
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Currency & Theme Preferences */}
      <section className="ft-card p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <Palette className="w-5 h-5 text-[#16A779]" />
          <div>
            <h2 className="text-base font-bold text-[#142B45] dark:text-white">
              Display &amp; Currency Preferences
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Customize currency formatting and interface theme
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="ft-label">Currency Preference</label>
            <select
              className="ft-input"
              value={prefs.currency_preference}
              onChange={(e) =>
                handlePreferencesSave({ ...prefs, currency_preference: e.target.value })
              }
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="ft-label">Theme Preference</label>
            <div className="grid grid-cols-2 gap-2.5">
              {['light', 'dark'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handlePreferencesSave({ ...prefs, theme_preference: mode })}
                  className={`py-2.5 px-4 rounded-xl text-sm font-semibold border capitalize transition-all ${
                    prefs.theme_preference === mode
                      ? 'border-[#16A779] bg-[#ECFDF7] text-[#0E7353] dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'border-[#D7E0EA] dark:border-slate-600 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {mode} Mode
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Change Password */}
      <section className="ft-card p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <Lock className="w-5 h-5 text-[#16A779]" />
          <div>
            <h2 className="text-base font-bold text-[#142B45] dark:text-white">Change Password</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Use a strong password with at least 8 characters
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordSave} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="ft-label">Current Password</label>
            <input
              type="password"
              className="ft-input"
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            />
          </div>
          <div>
            <label className="ft-label">New Password</label>
            <input
              type="password"
              className="ft-input"
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            />
          </div>
          <div>
            <label className="ft-label">Confirm Password</label>
            <input
              type="password"
              className="ft-input"
              value={passwords.confirmPassword}
              onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
            />
          </div>
          <div className="sm:col-span-3 flex justify-end">
            <button type="submit" className="ft-btn-primary">
              Update Password
            </button>
          </div>
        </form>
      </section>

      {/* Account Settings */}
      <section className="ft-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-[#142B45] dark:text-slate-300 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-[#142B45] dark:text-white">Account Session</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sign out from this browser session safely.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-[#DC2626] font-semibold text-sm px-4 py-2.5 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </section>
    </div>
  );
}

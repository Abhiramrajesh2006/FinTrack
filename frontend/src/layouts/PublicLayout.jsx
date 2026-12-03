import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '../assets/Logo';
import { useAuth } from '../hooks/useAuth';

export default function PublicLayout({ children }) {
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-[#253449]">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E5EAF0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="focus:outline-none">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#intro" className="hover:text-[#142B45] transition-colors">
              Overview
            </a>
            <a href="#features" className="hover:text-[#142B45] transition-colors">
              Features
            </a>
            <a href="#preview" className="hover:text-[#142B45] transition-colors">
              Dashboard Preview
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard" className="ft-btn-emerald">
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-[#142B45] hover:text-[#16A779] px-3 py-2 transition-colors"
                >
                  Sign In
                </Link>
                <Link to="/register" className="ft-btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="md:hidden p-2 rounded-xl text-[#142B45] hover:bg-slate-100"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-[#E5EAF0] bg-white px-4 py-4 space-y-3">
            <a
              href="#intro"
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-semibold text-slate-600 py-1.5"
            >
              Overview
            </a>
            <a
              href="#features"
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-semibold text-slate-600 py-1.5"
            >
              Features
            </a>
            <a
              href="#preview"
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-semibold text-slate-600 py-1.5"
            >
              Dashboard Preview
            </a>
            <div className="pt-2 flex flex-col gap-2">
              {isAuthenticated ? (
                <Link to="/dashboard" className="ft-btn-emerald w-full">
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="ft-btn-secondary w-full">
                    Sign In
                  </Link>
                  <Link to="/register" className="ft-btn-primary w-full">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#142B45] text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <Logo light />
              <p className="mt-4 text-sm text-slate-300/85 max-w-md leading-relaxed">
                FinTrack helps individuals organize income, control category spending, stay within monthly budgets, and build consistent financial clarity.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-300/80">
                <li>
                  <a href="#features" className="hover:text-white transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#preview" className="hover:text-white transition-colors">
                    Dashboard Preview
                  </a>
                </li>
                <li>
                  <Link to="/register" className="hover:text-white transition-colors">
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Account</h4>
              <ul className="space-y-2 text-sm text-slate-300/80">
                <li>
                  <Link to="/login" className="hover:text-white transition-colors">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/forgot-password" className="hover:text-white transition-colors">
                    Reset Password
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-white transition-colors">
                    Live Workspace
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} FinTrack Personal Finance. Built for modern financial clarity.</p>
            <p>All figures formatted in Indian Rupees (₹) by default.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

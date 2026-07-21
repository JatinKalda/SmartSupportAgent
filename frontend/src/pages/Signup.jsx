import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Eye, EyeOff, Loader2, ShieldCheck, User, Mail, Lock } from 'lucide-react';
import { signupUser } from '../services/auth';
import toast from 'react-hot-toast';

export default function Signup() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const getPasswordStrength = (val) => {
    if (!val) return '';
    if (val.length >= 12 && /[A-Z]/.test(val) && /[0-9]/.test(val) && /[^A-Za-z0-9]/.test(val)) return 'Strong';
    if (val.length >= 8 && /[A-Z]/.test(val) && /[0-9]/.test(val)) return 'Medium';
    return 'Weak';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      await signupUser({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
      });
      toast.success('Operator deployment successful.');
      navigate('/dashboard');
    } catch (error) {
      console.error('Signup error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const strength = getPasswordStrength(form.password);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="p-1.5 bg-primary-500/10 rounded-lg text-primary-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-extrabold text-primary-400 uppercase tracking-widest">Register Operator</span>
        </div>
        <h2 className="text-2xl font-black text-slate-100 tracking-tight">Deploy Profile</h2>
        <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
          Set up your operator identity below. Make sure to use organization-wide cipher complexities.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {/* Name Fields */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">First Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-650 w-4 h-4" />
              <input
                type="text"
                name="firstName"
                value={form.firstName}
                required
                onChange={handleChange}
                placeholder="Jane"
                className="input-field pl-10"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Last Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-655 w-4 h-4" />
              <input
                type="text"
                name="lastName"
                value={form.lastName}
                required
                onChange={handleChange}
                placeholder="Doe"
                className="input-field pl-10"
              />
            </div>
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Security Identifier (Email)
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-650 w-4 h-4" />
            <input
              type="email"
              name="email"
              value={form.email}
              required
              onChange={handleChange}
              placeholder="jane.doe@smartsupport.ai"
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Access Cipher (Password)
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-650 w-4 h-4" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={form.password}
              required
              onChange={handleChange}
              placeholder="Choose a strong password"
              className="input-field pl-10 pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-4 inline-flex items-center text-slate-600 hover:text-slate-300 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {strength && (
            <p className="mt-2 text-[10px] font-semibold text-slate-500">
              Cipher security rating:{' '}
              <span className={`font-bold ${
                strength === 'Strong' ? 'text-emerald-400' :
                strength === 'Medium' ? 'text-primary-400' : 'text-rose-450'
              }`}>{strength}</span>
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Confirm Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-650 w-4 h-4" />
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              required
              onChange={handleChange}
              placeholder="Repeat password"
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 text-xs uppercase tracking-wider font-extrabold mt-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin w-4 h-4" />
              <span>Deploying Operator Profile...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4.5 h-4.5" />
              <span>Create Operator Profile</span>
            </>
          )}
        </button>
      </form>

      <div className="pt-2 border-t border-slate-800/60 text-center">
        <p className="text-xs text-slate-500 font-semibold">
          Already verified?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 font-bold hover:underline">
            Sign in to console
          </Link>
        </p>
      </div>
    </div>
  );
}

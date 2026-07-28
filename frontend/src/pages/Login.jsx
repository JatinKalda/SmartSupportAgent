import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Eye, EyeOff, Loader2, KeyRound, Mail, ShieldCheck, RefreshCw, ArrowLeft } from 'lucide-react';
import { loginUser, googleLoginUser, verifyOtpUser, resendOtpCode } from '../services/auth';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '', rememberMe: false });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // 2FA OTP State
  const [isOtpStage, setIsOtpStage] = useState(false);
  const [targetEmail, setTargetEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [isResending, setIsResending] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (clientId && window.google && !isOtpStage) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleLogin,
      });
      const btnEl = document.getElementById('google-signin-btn');
      if (btnEl) {
        window.google.accounts.id.renderButton(
          btnEl,
          {
            theme: 'filled_blue',
            size: 'large',
            width: '380',
            shape: 'pill'
          }
        );
      }
    }
  }, [isOtpStage]);

  const handleGoogleLogin = async (response) => {
    setIsSubmitting(true);
    try {
      await googleLoginUser(response.credential);
      toast.success('Access authorized with Google. Welcome!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Google Auth failure:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setForm((prev) => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Email and password are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await loginUser({ email: form.email, password: form.password });
      if (res && (res.requireOtp || res.requireOtp === true)) {
        setIsOtpStage(true);
        setTargetEmail(res.email || form.email);
        toast.success(`6-digit OTP code emailed to ${res.email || form.email}`);
        return;
      }
      toast.success('Access authorized. Welcome back.');
      navigate('/dashboard');
    } catch (error) {
      console.error('Login failure:', error);
      // Fallback: If OTP requirement exists in response payload
      if (error && error.data && error.data.requireOtp) {
        setIsOtpStage(true);
        setTargetEmail(error.data.email || form.email);
        toast.success(`6-digit OTP code emailed to ${error.data.email || form.email}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpCode || otpCode.length !== 6) {
      toast.error('Please enter the 6-digit OTP verification code.');
      return;
    }

    setIsSubmitting(true);
    try {
      await verifyOtpUser({ email: targetEmail, otpCode });
      toast.success('Identity verified! Access granted.');
      navigate('/dashboard');
    } catch (error) {
      console.error('OTP verification failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setIsResending(true);
    try {
      await resendOtpCode(targetEmail);
      toast.success(`New 6-digit OTP code sent to ${targetEmail}`);
    } catch (error) {
      console.error('Resend OTP failed:', error);
    } finally {
      setIsResending(false);
    }
  };

  if (isOtpStage) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <button
            type="button"
            onClick={() => setIsOtpStage(false)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors mb-4 font-semibold"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Login
          </button>

          <div className="flex items-center gap-2 mb-1.5">
            <div className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest">2FA Security Authentication</span>
          </div>
          <h2 className="text-2xl font-black text-slate-100 tracking-tight">Enter Verification Code</h2>
          <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
            We sent a 6-digit OTP code to <strong className="text-indigo-300">{targetEmail}</strong>. Please check your Gmail inbox.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleVerifyOtp}>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">
              6-Digit Security OTP Code
            </label>
            <input
              type="text"
              maxLength={6}
              value={otpCode}
              required
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              placeholder="123456"
              className="w-full text-center text-3xl font-mono tracking-[0.4em] py-3 bg-slate-900/80 border border-indigo-500/30 rounded-xl text-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || otpCode.length !== 6}
            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying Identity...
              </>
            ) : (
              'Verify Code & Access System'
            )}
          </button>
        </form>

        <div className="pt-2 text-center border-t border-slate-800">
          <p className="text-xs text-slate-400">
            Didn't receive the email?{' '}
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={isResending}
              className="text-indigo-400 hover:text-indigo-300 font-bold inline-flex items-center gap-1 transition-colors"
            >
              {isResending ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" /> Resending...
                </>
              ) : (
                <>
                  <RefreshCw className="w-3 h-3" /> Resend Code
                </>
              )}
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="p-1.5 bg-primary-500/10 rounded-lg text-primary-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-extrabold text-primary-400 uppercase tracking-widest">Operator Authorization</span>
        </div>
        <h2 className="text-2xl font-black text-slate-100 tracking-tight">System Gateway</h2>
        <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
          Input your node credentials to access the ticket database ledger and Gemini AI router pipelines.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {/* Email */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Security Identifier (Email)
          </label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 w-4 h-4" />
            <input
              type="email"
              name="email"
              value={form.email}
              required
              onChange={handleChange}
              placeholder="operator@smartsupport.ai"
              className="input-field pl-11"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Access Cipher (Password)
            </label>
            <Link 
              to="/forgot-password" 
              className="text-[10px] text-primary-400 hover:text-primary-300 font-bold uppercase tracking-wider"
            >
              Lost passcode?
            </Link>
          </div>
          <div className="relative">
            <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 w-4 h-4" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={form.password}
              required
              onChange={handleChange}
              placeholder="••••••••••••"
              className="input-field pl-11 pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-4 inline-flex items-center text-slate-600 hover:text-slate-300 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Remember me */}
        <div className="flex items-center gap-2.5 py-1">
          <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-400 cursor-pointer select-none">
            <input
              type="checkbox"
              name="rememberMe"
              checked={form.rememberMe}
              onChange={handleChange}
              className="h-4 w-4 rounded-md border-slate-800 bg-slate-950 text-primary-500 focus:ring-primary-500/20 focus:outline-none"
            />
            <span>Remember device session</span>
          </label>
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
              <span>Authorizing Node...</span>
            </>
          ) : (
            <span>Authorize Access</span>
          )}
        </button>
      </form>

      {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
        <div className="space-y-4">
          <div className="relative flex items-center justify-center my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800/60"></div>
            </div>
            <span className="relative px-3 bg-slate-950 text-[9px] font-bold text-slate-500 uppercase tracking-widest">
              Or Authenticate With
            </span>
          </div>
          <div className="flex justify-center">
            <div id="google-signin-btn" className="w-full flex justify-center"></div>
          </div>
        </div>
      )}

      <div className="pt-2 border-t border-slate-800/60 text-center">
        <p className="text-xs text-slate-500 font-semibold">
          No operator workspace?{' '}
          <Link to="/signup" className="text-primary-400 hover:text-primary-300 font-bold hover:underline">
            Deploy profiles
          </Link>
        </p>
      </div>
    </div>
  );
}

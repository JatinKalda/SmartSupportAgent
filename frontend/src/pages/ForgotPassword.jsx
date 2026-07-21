import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Mail, ArrowLeft, Loader2 } from 'lucide-react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);
    try {
      await authAPI.forgotPassword({ email });
      setIsSent(true);
      toast.success('If the email exists, a password reset link has been dispatched.');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="p-1.5 bg-primary-500/10 rounded-lg text-primary-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-extrabold text-primary-400 uppercase tracking-widest">Access Recovery</span>
        </div>
        <h2 className="text-2xl font-black text-slate-100 tracking-tight">Restore Session</h2>
        <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
          Forgot your operator console credentials? Enter your verified security identifier to dispatch reset instructions.
        </p>
      </div>

      {!isSent ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Operator Identifier (Email)
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 w-4 h-4" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@smartsupport.ai"
                className="input-field pl-11"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 text-xs uppercase tracking-wider font-extrabold"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin w-4 h-4" />
                <span>Dispatching Reset Key...</span>
              </>
            ) : (
              <span>Dispatch Reset Key</span>
            )}
          </button>
        </form>
      ) : (
        <div className="p-4.5 rounded-2xl border border-emerald-500/10 bg-emerald-500/5 text-xs text-emerald-450 leading-relaxed space-y-2">
          <p className="font-bold text-emerald-400">✅ Reset request completed</p>
          <p className="text-slate-450">
            If the email <strong>{email}</strong> is registered on our secure node, you will receive password restoration steps shortly.
          </p>
        </div>
      )}

      <div className="pt-2 border-t border-slate-800/60 text-center">
        <Link 
          to="/login" 
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-350 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to gateway</span>
        </Link>
      </div>
    </div>
  );
}

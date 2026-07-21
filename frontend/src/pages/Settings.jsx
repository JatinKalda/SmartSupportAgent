import React, { useState } from 'react';
import { Settings as SettingsIcon, Database, Cpu, ShieldCheck, ToggleLeft, ToggleRight, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Settings() {
  const [model, setModel] = useState('gemini-2.0-flash');
  const [dbSSL, setDbSSL] = useState(true);
  const [demoMode, setDemoMode] = useState(false);

  const handleSave = () => {
    toast.success('System configuration parameters saved.');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-primary-400"></span>
          <span className="text-[10px] font-bold text-primary-400 uppercase tracking-widest">Configuration Console</span>
        </div>
        <h1 className="text-2.5xl font-black text-slate-100 tracking-tight">System Settings</h1>
        <p className="text-slate-400 text-xs mt-1">
          Adjust model parameters, connection pool sizes, database targets, and operator session expirations.
        </p>
      </div>

      <div className="space-y-6">
        {/* LLM Engine Config */}
        <div className="card space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-900/60 pb-3.5">
            <Cpu className="w-5 h-5 text-primary-400" />
            <h3 className="text-sm font-black text-slate-200 uppercase tracking-wider">AI LLM Model Settings</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Model Version</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-2xl text-xs font-bold uppercase tracking-wider text-slate-350 focus:outline-none focus:border-primary-500/60"
              >
                <option value="gemini-2.0-flash">gemini-2.0-flash (Active)</option>
                <option value="gemini-1.5-pro">gemini-1.5-pro</option>
                <option value="gemini-1.0-pro">gemini-1.0-pro</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Confidence Cutoff (Temperature)</label>
              <input
                type="number"
                disabled
                value={0.7}
                className="input-field disabled:opacity-50 text-xs font-mono font-bold"
              />
            </div>
          </div>
        </div>

        {/* Database Config */}
        <div className="card space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-900/60 pb-3.5">
            <Database className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-black text-slate-200 uppercase tracking-wider">Relational Database Core</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Active Connection URL (Neon Pooler)</label>
              <input
                type="text"
                disabled
                value="postgresql://neondb_owner:***@ep-aged-grass-aon46x7o-pooler.c-2.ap-southeast-1.aws.neon.tech/neondb"
                className="input-field disabled:opacity-60 text-xs font-mono text-slate-400"
              />
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <h4 className="text-xs font-bold text-slate-200">Force SSL Authentication</h4>
                <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Enforces channel_binding=require and encrypted client sockets.</p>
              </div>
              <button 
                onClick={() => setDbSSL(!dbSSL)}
                className="text-primary-400 hover:text-primary-300 transition-colors"
              >
                {dbSSL ? <ToggleRight className="w-9 h-9" /> : <ToggleLeft className="w-9 h-9" />}
              </button>
            </div>
          </div>
        </div>

        {/* Dev tools */}
        <div className="card space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-900/60 pb-3.5">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            <h3 className="text-sm font-black text-slate-200 uppercase tracking-wider">Console Security Parameter</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-1">
              <div>
                <h4 className="text-xs font-bold text-slate-200">Local Sandbox (Demo Offline Mode)</h4>
                <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Disables SQL transaction routing; mock datasets inside localStorage instead.</p>
              </div>
              <button 
                onClick={() => setDemoMode(!demoMode)}
                className="text-slate-500 hover:text-slate-350 transition-colors"
              >
                {demoMode ? <ToggleRight className="w-9 h-9 text-primary-400" /> : <ToggleLeft className="w-9 h-9" />}
              </button>
            </div>
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          className="btn-primary flex items-center justify-center gap-2 py-3.5 text-xs font-black uppercase tracking-wider w-full"
        >
          <Sparkles className="w-4 h-4" />
          <span>Commit Configurations</span>
        </button>
      </div>
    </div>
  );
}

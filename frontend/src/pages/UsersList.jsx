import React, { useEffect, useState } from 'react';
import { Users, Shield, ShieldAlert, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react';
import { userAPI } from '../services/api';
import { getUser } from '../services/auth';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

export default function UsersList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const currentUser = getUser();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data } = await userAPI.getAll();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load user accounts database.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    if (currentUser && currentUser.id === userId) {
      toast.error('Operation aborted: You cannot disable your own admin account.');
      return;
    }

    setUpdatingId(userId);
    try {
      const { data } = await userAPI.update(userId, { enabled: !currentStatus });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, enabled: data.enabled } : u));
      toast.success(`Account ${data.enabled ? 'enabled' : 'disabled'} successfully.`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to update account status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    if (currentUser && currentUser.id === userId) {
      toast.error('Operation aborted: You cannot demote your own admin account.');
      return;
    }

    setUpdatingId(userId);
    try {
      const { data } = await userAPI.update(userId, { role: newRole });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: data.role } : u));
      toast.success(`Role updated to ${data.role}.`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to update user role.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <LoadingSpinner size="lg" />
        <p className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest animate-pulse">Synchronizing identity ledger...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-primary-400"></span>
          <span className="text-[10px] font-bold text-primary-400 uppercase tracking-widest">Administrative Panel</span>
        </div>
        <h1 className="text-2.5xl font-black text-slate-100 tracking-tight">Identity Management</h1>
        <p className="text-slate-400 text-xs mt-1">
          Review registered operators, modify roles, or restrict network access to user profiles.
        </p>
      </div>

      {/* Users table */}
      <div className="bg-slate-950/40 border border-slate-900 rounded-2.5xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-900 bg-slate-950/80">
                <th className="p-4.5 text-[9px] font-bold uppercase tracking-widest text-slate-500">User Account</th>
                <th className="p-4.5 text-[9px] font-bold uppercase tracking-widest text-slate-500">Provider</th>
                <th className="p-4.5 text-[9px] font-bold uppercase tracking-widest text-slate-500">System Role</th>
                <th className="p-4.5 text-[9px] font-bold uppercase tracking-widest text-slate-500">Status</th>
                <th className="p-4.5 text-[9px] font-bold uppercase tracking-widest text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/60">
              {users.map((user) => {
                const isSelf = currentUser && currentUser.id === user.id;
                
                return (
                  <tr key={user.id} className="hover:bg-slate-950/20 transition-colors">
                    <td className="p-4.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-primary-400 font-extrabold text-xs">
                          {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-slate-200">
                            {user.firstName} {user.lastName} {isSelf && <span className="text-[9px] bg-primary-500/10 border border-primary-500/20 text-primary-400 px-1.5 py-0.5 rounded-md ml-1 font-bold">YOU</span>}
                          </p>
                          <p className="text-[10px] text-slate-500 font-semibold mt-0.5">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4.5">
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${
                        user.provider === 'GOOGLE' ? 'text-blue-400' : 'text-slate-400'
                      }`}>
                        {user.provider}
                      </span>
                    </td>
                    <td className="p-4.5">
                      <div className="flex items-center gap-2">
                        {user.role === 'ADMIN' ? (
                          <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                        ) : user.role === 'AGENT' ? (
                          <Shield className="w-3.5 h-3.5 text-amber-500" />
                        ) : (
                          <Users className="w-3.5 h-3.5 text-slate-500" />
                        )}
                        <select
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          disabled={isSelf || updatingId === user.id}
                          className="bg-slate-950 border border-slate-800 rounded-lg text-xs font-bold text-slate-350 focus:outline-none py-1 px-2 uppercase tracking-wide cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <option value="CUSTOMER">Customer</option>
                          <option value="AGENT">Agent</option>
                          <option value="ADMIN">Admin</option>
                        </select>
                      </div>
                    </td>
                    <td className="p-4.5">
                      <span className={`badge ${user.enabled ? 'badge-satisfied' : 'badge-frustrated'}`}>
                        {user.enabled ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="p-4.5 text-right">
                      <button
                        onClick={() => handleToggleStatus(user.id, user.enabled)}
                        disabled={isSelf || updatingId === user.id}
                        className={`text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-xl border transition-all ${
                          user.enabled
                            ? 'bg-rose-500/5 hover:bg-rose-500/10 text-rose-450 border-rose-500/10'
                            : 'bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-450 border-emerald-500/10'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {updatingId === user.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin mx-auto" />
                        ) : user.enabled ? (
                          'Revoke Access'
                        ) : (
                          'Restore Access'
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Users as UsersIcon, UserPlus, Shield, CheckCircle, XCircle, AlertCircle, RefreshCw, Trash2, Key, Mail } from 'lucide-react';
import { User, UserRole } from '../types';
import { api } from '../services/api';
import { EditEmailModal } from '../components/EditEmailModal';
import { ResetUserPasswordModal } from '../components/ResetUserPasswordModal';
import { ConfirmDeleteUserModal } from '../components/ConfirmDeleteUserModal';

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New User Form State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('Technician');
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Modals for Edit Email, Reset Password & Delete User
  const [selectedUserForEmail, setSelectedUserForEmail] = useState<User | null>(null);
  const [selectedUserForPassword, setSelectedUserForPassword] = useState<User | null>(null);
  const [selectedUserForDelete, setSelectedUserForDelete] = useState<User | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch user accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError(null);
    try {
      await api.createUser({
        username: newUsername,
        email: newEmail,
        password: newPassword,
        role: newRole
      });
      setShowCreateModal(false);
      setNewUsername('');
      setNewEmail('');
      setNewPassword('');
      fetchUsers();
    } catch (err: any) {
      setCreateError(err.message || 'Failed to create user account');
    } finally {
      setCreateLoading(false);
    }
  };

  const toggleUserActive = async (user: User) => {
    try {
      await api.updateUser(user.id, { is_active: !user.is_active });
      fetchUsers();
    } catch (err: any) {
      setError(err.message || 'Failed to update user state');
    }
  };

  const changeUserRole = async (user: User, role: UserRole) => {
    try {
      await api.updateUser(user.id, { role });
      fetchUsers();
    } catch (err: any) {
      setError(err.message || 'Failed to update user role');
    }
  };

  const confirmDeleteUser = async () => {
    if (!selectedUserForDelete) return;
    setDeleteLoading(true);
    try {
      await api.deleteUser(selectedUserForDelete.id);
      setSelectedUserForDelete(null);
      fetchUsers();
    } catch (err: any) {
      setError(err.message || 'Failed to delete user account');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">User Account Management</h2>
          <p className="text-xs text-slate-500">
            Control technician access and Role-Based Access Controls (RBAC).
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add User Account</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-6">User</th>
                <th className="py-3 px-6">Email</th>
                <th className="py-3 px-6">Role</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6">Created</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-6 font-bold text-slate-900 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-slate-900 text-amber-400 font-bold flex items-center justify-center text-xs">
                      {u.username.slice(0, 2).toUpperCase()}
                    </div>
                    <span>{u.username}</span>
                  </td>
                  <td className="py-3.5 px-6 text-slate-600 font-medium">
                    <div className="flex items-center gap-1.5">
                      <span>{u.email}</span>
                      <button
                        onClick={() => setSelectedUserForEmail(u)}
                        className="text-slate-400 hover:text-amber-700 p-1"
                        title="Edit User Email"
                      >
                        <Mail className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-6">
                    <select
                      value={u.role}
                      onChange={(e) => changeUserRole(u, e.target.value as UserRole)}
                      className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500"
                    >
                      <option value="Admin">Admin</option>
                      <option value="Technician">Technician</option>
                      <option value="Viewer">Viewer</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-6">
                    {u.is_active ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle className="w-3 h-3 mr-1" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-200">
                        <XCircle className="w-3 h-3 mr-1" /> Disabled
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-6 text-slate-500">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 px-6 text-right space-x-2">
                    <button
                      onClick={() => setSelectedUserForPassword(u)}
                      className="px-2.5 py-1 bg-amber-50 text-amber-800 hover:bg-amber-100 rounded font-semibold text-[11px] border border-amber-200 transition-colors"
                      title="Reset User Password"
                    >
                      Reset Password
                    </button>

                    <button
                      onClick={() => toggleUserActive(u)}
                      className={`px-3 py-1 rounded font-semibold text-[11px] transition-colors ${
                        u.is_active
                          ? 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                      }`}
                    >
                      {u.is_active ? 'Deactivate' : 'Enable Account'}
                    </button>

                    <button
                      onClick={() => setSelectedUserForDelete(u)}
                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors inline-flex items-center"
                      title="Delete User Account"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-lg">Add New User Account</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              {createError && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">
                  {createError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Username</label>
                <input
                  type="text"
                  required
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="e.g. John"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="john@test.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-semibold focus:border-amber-500 focus:outline-none"
                >
                  <option value="Admin">Admin (Full Control)</option>
                  <option value="Technician">Technician (Create &amp; History)</option>
                  <option value="Viewer">Viewer (Read-Only Metrics)</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="px-4 py-2 bg-amber-500 text-white rounded-lg text-xs font-semibold hover:bg-amber-600 disabled:opacity-50"
                >
                  {createLoading ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Email Custom Modal */}
      <EditEmailModal
        user={selectedUserForEmail}
        isOpen={Boolean(selectedUserForEmail)}
        onClose={() => setSelectedUserForEmail(null)}
        onSuccess={fetchUsers}
      />

      {/* Reset User Password Custom Modal */}
      <ResetUserPasswordModal
        user={selectedUserForPassword}
        isOpen={Boolean(selectedUserForPassword)}
        onClose={() => setSelectedUserForPassword(null)}
        onSuccess={fetchUsers}
      />

      {/* Delete User Custom Modal */}
      <ConfirmDeleteUserModal
        user={selectedUserForDelete}
        isOpen={Boolean(selectedUserForDelete)}
        loading={deleteLoading}
        onClose={() => setSelectedUserForDelete(null)}
        onConfirm={confirmDeleteUser}
      />
    </div>
  );
};

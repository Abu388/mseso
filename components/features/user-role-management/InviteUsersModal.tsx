'use client';

import { useState } from 'react';
import { X, Mail, Loader2 } from 'lucide-react';
import { useInviteUser } from '@/hooks/queries/useUserManagement';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function InviteUsersModal({ isOpen, onClose }: Props) {
  const { mutate: inviteMutation, isPending } = useInviteUser();
  const [emails, setEmails] = useState('');
  const [role, setRole] = useState('Staff');
  const [department, setDepartment] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailList = emails
      .split(/[,\n]/)
      .map((e) => e.trim())
      .filter(Boolean);
    let done = 0;
    emailList.forEach((email) => {
      inviteMutation(
        { email, role, department },
        {
          onSettled: () => {
            done++;
            if (done === emailList.length) onClose();
          },
        },
      );
    });
    if (emailList.length === 0) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 pt-16 sm:pt-4">
      <div
        className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] shadow-2xl border border-slate-100 overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        <div className="relative px-6 pt-6 pb-4">
          <div className="absolute inset-0 bg-linear-to-br from-violet-50 via-white to-purple-50/30" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center size-10 rounded-xl bg-violet-600 shadow-lg shadow-violet-600/25">
                <Mail className="size-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Invite Users
                </h2>
                <p className="text-sm text-slate-500 mt-0.5">
                  Send email invitations to new team members
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-white/80 transition-colors"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>
        <div className="h-px bg-linear-to-r from-transparent via-slate-200 to-transparent mx-6" />
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 text-sm overflow-y-auto flex-1 min-h-0"
        >
          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-1.5">
              Email Addresses
            </label>
            <textarea
              required
              value={emails}
              onChange={(e) => setEmails(e.target.value)}
              rows={4}
              className="w-full bg-slate-50/80 border border-slate-200 rounded-xl py-2.5 px-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm resize-none transition-all"
              placeholder="Enter emails separated by commas or new lines"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-1.5">
                Assign Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-50/80 border border-slate-200 rounded-xl py-2.5 px-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all cursor-pointer"
              >
                <option value="Administrator">Administrator</option>
                <option value="Manager">Manager</option>
                <option value="Supervisor">Supervisor</option>
                <option value="Staff">Staff</option>
              </select>
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-1.5">
                Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full bg-slate-50/80 border border-slate-200 rounded-xl py-2.5 px-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all"
                placeholder="e.g. IT"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 bg-linear-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 disabled:opacity-50 text-white font-semibold rounded-xl shadow-lg shadow-violet-600/25 hover:shadow-violet-600/40 transition-all flex items-center justify-center gap-2 text-sm"
          >
            {isPending && <Loader2 className="size-4 animate-spin" />}
            Send Invitations
          </button>
        </form>
      </div>
    </div>
  );
}

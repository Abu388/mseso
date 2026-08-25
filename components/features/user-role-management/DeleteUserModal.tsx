'use client';

import { X, Trash2, Loader2 } from 'lucide-react';
import { useDeleteUser } from '@/hooks/queries/useUserManagement';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  userId: string | null;
  userName: string;
}

export default function DeleteUserModal({
  isOpen,
  onClose,
  userId,
  userName,
}: Props) {
  const { mutate: deleteMutation, isPending } = useDeleteUser();

  if (!isOpen || !userId) return null;

  const handleConfirm = () => {
    deleteMutation(userId, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 pt-20 sm:pt-4">
      <div
        className="bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-slate-100 overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between p-5 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100">
              <Trash2 className="size-4 text-red-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Delete User</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="px-5 pb-5">
          <p className="text-xs text-slate-600 leading-relaxed">
            Are you sure you want to delete <strong>{userName}</strong>? This
            action cannot be undone and all associated data will be permanently
            removed.
          </p>
          <div className="flex items-center gap-3 mt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isPending}
              className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5"
            >
              {isPending && <Loader2 className="size-3.5 animate-spin" />}
              Delete User
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

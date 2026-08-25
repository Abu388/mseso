'use client';

import { X, Ban, Loader2 } from 'lucide-react';

interface RevokeConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  alertId: string;
  popupTitle: string;
  isPending?: boolean;
}

export const RevokeConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  alertId,
  popupTitle,
  isPending
}: RevokeConfirmModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 pt-20 sm:pt-4">
      <div
        className="bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-gray-100 overflow-hidden"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between p-5 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
              <Ban className="size-4 text-amber-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Revoke Alert</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="px-5 pb-5">
          <p className="text-xs text-gray-600 leading-relaxed">
            Are you sure you want to revoke <span className="font-bold text-gray-900">{popupTitle}</span>?
            Recipients will no longer see this alert.
          </p>
          <p className="text-[10px] text-gray-400 mt-2">Alert ID: {alertId}</p>

          <div className="flex items-center gap-3 mt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isPending}
              className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-1.5"
            >
              {isPending && <Loader2 className="size-3.5 animate-spin" />}
              Revoke
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

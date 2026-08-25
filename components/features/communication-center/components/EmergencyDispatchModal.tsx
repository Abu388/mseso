'use client';

import { useState } from 'react';
import { AlertTriangle, ShieldAlert, X, Radio, Send, Loader2, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import { sendMessage } from '@/services/api/communication';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const EMERGENCY_PRESETS = [
  { id: 'e-1', title: 'FACILITY LOCKDOWN', note: 'Immediate security lockdown initiated across all zones. Stand by for guard clearance.' },
  { id: 'e-2', title: 'FIRE EVACUATION', note: 'Fire alarm triggered. Evacuate main building via emergency stairwells immediately.' },
  { id: 'e-3', title: 'SECURITY PERIMETER BREACH', note: 'Unidentified access breach detected at Sector B gate. Rapid response team dispatched.' },
  { id: 'e-4', title: 'MEDICAL EMERGENCY', note: 'Medical response required at Site B warehouse. On-site paramedics dispatched.' },
];

export default function EmergencyDispatchModal({ isOpen, onClose }: Props) {
  const [selectedPreset, setSelectedPreset] = useState(EMERGENCY_PRESETS[0]);
  const [customNote, setCustomNote] = useState(EMERGENCY_PRESETS[0].note);
  const [isDispatching, setIsDispatching] = useState(false);

  if (!isOpen) return null;

  const handleDispatch = async () => {
    setIsDispatching(true);
    try {
      await sendMessage({
        messageType: 'Mass Message',
        title: selectedPreset.title,
        content: customNote,
        priority: 'Critical',
        deliveryChannels: ['Push', 'SMS', 'Email'],
        recipients: [],
      });
      toast.error(`🚨 EMERGENCY BROADCAST DISPATCHED: "${selectedPreset.title}"`, {
        duration: 6000,
      });
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to dispatch emergency broadcast';
      toast.error(message);
    } finally {
      setIsDispatching(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border-2 border-rose-500/80 rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-rose-700 to-red-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-xs">
              <ShieldAlert className="size-6 text-white animate-pulse" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight uppercase">Rapid Emergency SOS Dispatch</h2>
              <p className="text-xs text-rose-200">High Priority Multi-Channel Override Broadcast</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white rounded-xl hover:bg-white/10"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Select Emergency Scenario
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {EMERGENCY_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setSelectedPreset(preset);
                    setCustomNote(preset.note);
                  }}
                  className={`p-3 rounded-2xl border text-left text-xs font-bold transition-all ${
                    selectedPreset.id === preset.id
                      ? 'bg-rose-50 border-rose-500 text-rose-900 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Radio className={`size-3.5 ${selectedPreset.id === preset.id ? 'text-rose-600' : 'text-slate-400'}`} />
                    <span>{preset.title}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Broadcast Message Content
            </label>
            <textarea
              rows={3}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          {/* Alert Channels Banner */}
          <div className="p-3 bg-rose-50/80 border border-rose-200/80 rounded-2xl flex items-center justify-between text-xs font-semibold text-rose-900">
            <div className="flex items-center gap-2">
              <Volume2 className="size-4 text-rose-600 animate-bounce" />
              <span>Channels: SMS + Push Siren + Voice Broadcast + Email</span>
            </div>
            <span className="bg-rose-600 text-white text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full">
              Critical Override
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDispatch}
            disabled={isDispatching || !customNote.trim()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-md transition-all disabled:opacity-50"
          >
            {isDispatching ? <Loader2 className="size-4 animate-spin" /> : <AlertTriangle className="size-4" />}
            <span>DISPATCH EMERGENCY ALERT NOW</span>
          </button>
        </div>
      </div>
    </div>
  );
}

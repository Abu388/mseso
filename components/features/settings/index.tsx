import { Settings } from "lucide-react";

export default function SettingsView() {
  return (
    <div className="animate-fade-in-up">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100">
            <Settings className="h-6 w-6 text-slate-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Settings</h2>
            <p className="mt-1 text-sm text-slate-500 leading-relaxed">
              Platform configuration, preferences, and system settings.
            </p>
          </div>
        </div>
        <div className="mt-8 flex h-56 sm:h-64 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50">
          <div className="text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100">
              <Settings className="h-5 w-5 text-slate-400" />
            </div>
            <p className="text-sm font-medium text-slate-400">
              Coming soon
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

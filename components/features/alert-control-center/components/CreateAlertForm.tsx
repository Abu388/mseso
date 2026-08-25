'use client';

import { useState, useRef, useCallback } from 'react';
import { useForm } from '@tanstack/react-form';
import Link from 'next/link';
import {
  Loader2,
  ChevronDown,
  ChevronsUpDown,
  Radio,
  Send,
  Shield,
  MessageSquare,
  MapPin,
  AlertTriangle,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Bell,
  Mail,
  Upload,
  FileImage,
  X,
  CheckCircle2,
  Zap,
  Users,
  Eye,
  Clock,
  Info,
  Check,
  FileCheck,
} from 'lucide-react';
import { createAlertSchema, useCreateAlert } from '@/hooks/mutations/useCreateAlert';
import type { CreateAlertSchemaType } from '@/hooks/mutations/useCreateAlert';
import type { DeliveryChannel, PriorityLevel, PollingQuestionItem, PollingOption } from '@/types/alert';
import { cn } from '@/lib/utils';
import { AlertPreviewModal } from './AlertPreviewModal';

const PRESET_OPTIONS_MAP: Record<string, { labels: string[]; responseOptions: PollingOption[] }> = {
  'help-check': {
    labels: ["I'm okay", "I need help", "I'm not in the area"],
    responseOptions: [
      { value: 'safe', label: "I'm okay" },
      { value: 'help', label: 'I need help' },
      { value: 'away', label: "I'm not in the area" },
    ],
  },
  'acknowledge-escalate': {
    labels: ['Acknowledge', 'Escalate'],
    responseOptions: [
      { value: 'acknowledge', label: 'Acknowledge' },
      { value: 'escalate', label: 'Escalate' },
    ],
  },
  'yes-no': {
    labels: ['Yes', 'No'],
    responseOptions: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
    ],
  },
};

const PRIORITY_CONFIG: Record<
  PriorityLevel,
  { color: string; bg: string; ring: string; icon: string; gradient: string }
> = {
  Critical: {
    color: 'text-red-600',
    bg: 'bg-red-50',
    ring: 'ring-red-200',
    icon: 'bg-red-100 text-red-600',
    gradient: 'from-red-500 to-rose-600',
  },
  Major: {
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    ring: 'ring-amber-200',
    icon: 'bg-amber-100 text-amber-600',
    gradient: 'from-amber-500 to-orange-500',
  },
  Minor: {
    color: 'text-sky-600',
    bg: 'bg-sky-50',
    ring: 'ring-sky-200',
    icon: 'bg-sky-100 text-sky-600',
    gradient: 'from-sky-500 to-blue-500',
  },
  Average: {
    color: 'text-slate-600',
    bg: 'bg-slate-50',
    ring: 'ring-slate-200',
    icon: 'bg-slate-100 text-slate-600',
    gradient: 'from-slate-400 to-slate-500',
  },
};

const CHANNEL_CONFIG: Record<
  DeliveryChannel,
  { icon: typeof MessageSquare; label: string; description: string }
> = {
  SMS: { icon: MessageSquare, label: 'SMS', description: 'Text message' },
  Push: { icon: Bell, label: 'Push', description: 'App notification' },
  Email: { icon: Mail, label: 'Email', description: 'Email broadcast' },
};

const RISK_LEVELS = ['Low Risk', 'Medium Risk', 'High Risk', 'Critical'] as const;

const formatCurrentTime = (format: 'full' | 'time' | 'date' | 'relative') => {
  const now = new Date();
  switch (format) {
    case 'time':
      return now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    case 'date':
      return now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    case 'relative':
      return 'Just now';
    case 'full':
    default: {
      const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
      const date = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      return `${time} — ${date}`;
    }
  }
};

const getRiskLevel = (value: string): string | null => {
  for (const risk of RISK_LEVELS) {
    if (value.includes(risk)) return risk;
  }
  return null;
};

const stripRiskLevel = (value: string): string => {
  return value.replace(/\s*[—•|,;]\s*(Critical|High Risk|Medium Risk|Low Risk)\s*$/i, '').trim();
};

const STAFF_LABELS: Record<string, string> = {
  'staff-all': 'All Staff',
  'all-field': 'All Field Staff',
  'dept-sec': 'Security Operations Team',
  'dept-hr': 'HR & Admin Team',
};

const STEPS = [
  { label: 'Alert Setup', icon: AlertTriangle, description: 'Configure alert basics' },
  { label: 'Mobile Display', icon: MessageSquare, description: 'Content for mobile' },
  { label: 'Delivery', icon: Send, description: 'Channels & attachments' },
  { label: 'Review & Send', icon: FileCheck, description: 'Review and broadcast' },
] as const;

export default function CreateAlertForm() {
  const { mutateAsync: sendAlert, isPending } = useCreateAlert();
  const [currentStep, setCurrentStep] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [timestampFormat, setTimestampFormat] = useState<'full' | 'time' | 'date' | 'relative'>('full');
  const [stepErrors, setStepErrors] = useState<Record<number, string[]>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultValues: CreateAlertSchemaType = {
    mode: 'Standard',
    targetStaffIds: [],
    popupTitle: '',
    priority: 'Critical',
    popupDescription: '',
    mobileDisplay: {
      incidentTitle: '',
      incidentBody: '',
      timestampMetadata: '',
      recommendationTitle: '',
      recommendationBody: '',
      summaryTitle: '',
      summaryBody: '',
    },
    attachmentFile: null,
    deliveryChannels: ['Push'],
    pollingQuestions: [],
  };

  const form = useForm({
    defaultValues,
    validators: {
      onChange: createAlertSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        const response = await sendAlert(value as CreateAlertSchemaType);
        alert(`Alert broadcast successfully! ID: ${response.alertId}`);
      } catch (err) {
        console.error('Failed to dispatch alert', err);
      }
    },
  });

  const currentPriority = form.state.values.priority;
  const currentChannels = form.state.values.deliveryChannels;
  const currentMode = form.state.values.mode;
  const totalSteps = currentMode === 'Polling' ? 4 : 4;

  const validateStep = useCallback(
    (step: number): boolean => {
      const values = form.state.values;
      const errors: string[] = [];

      if (step === 0) {
        if (values.targetStaffIds.length === 0) errors.push('Please select at least one recipient');
        if (!values.popupTitle || values.popupTitle.length < 3) errors.push('Popup title is required (min 3 chars)');
        if (!values.popupDescription || values.popupDescription.length < 5) errors.push('Popup description is required (min 5 chars)');
      } else if (step === 1) {
        const md = values.mobileDisplay;
        if (!md.incidentTitle) errors.push('Incident title is required');
        if (!md.incidentBody) errors.push('Incident body is required');
        if (!md.timestampMetadata) errors.push('Timestamp is required');
        if (!md.recommendationTitle) errors.push('Recommendation title is required');
        if (!md.recommendationBody) errors.push('Recommendation body is required');
        if (!md.summaryTitle) errors.push('Summary title is required');
        if (!md.summaryBody) errors.push('Summary body is required');
      } else if (step === 2) {
        if (values.deliveryChannels.length === 0) errors.push('Select at least one delivery channel');
      }

      setStepErrors((prev) => ({ ...prev, [step]: errors }));
      return errors.length === 0;
    },
    [form]
  );

  const handleNext = useCallback(() => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 3));
    }
  }, [currentStep, validateStep]);

  const handleBack = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  }, []);

  const handleStepClick = useCallback(
    (step: number) => {
      if (step < currentStep) {
        setCurrentStep(step);
      } else if (step === currentStep + 1) {
        handleNext();
      }
    },
    [currentStep, handleNext]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) form.setFieldValue('attachmentFile', file);
    },
    [form]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) form.setFieldValue('attachmentFile', file);
    },
    [form]
  );

  const removeFile = useCallback(() => {
    form.setFieldValue('attachmentFile', null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [form]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Back Link */}
      <Link
        href="/alert-control-center"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors group"
      >
        <ArrowLeft className="size-3.5 group-hover:-translate-x-0.5 transition-transform" />
        Back to Alert Control Center
      </Link>

      {/* Main Form Card */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        {/* Enhanced Header */}
        <div className="relative px-6 pt-7 pb-5 overflow-hidden">
          <div className="absolute inset-0 bg-linear-to-br from-red-50 via-white to-orange-50/30" />
          <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle_at_1px_1px,_slate-900_1px,_transparent_0)] bg-[length:24px_24px]" />
          <div className="relative">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center size-12 rounded-2xl bg-linear-to-br from-red-500 to-rose-600 shadow-lg shadow-red-500/25">
                  <AlertTriangle className="size-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Create Alert</h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Configure and broadcast emergency alerts to field staff
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold ring-1 ring-inset',
                    currentPriority === 'Critical'
                      ? 'bg-red-50 text-red-700 ring-red-200'
                      : currentPriority === 'Major'
                        ? 'bg-amber-50 text-amber-700 ring-amber-200'
                        : currentPriority === 'Minor'
                          ? 'bg-sky-50 text-sky-700 ring-sky-200'
                          : 'bg-slate-50 text-slate-700 ring-slate-200'
                  )}
                >
                  <span
                    className={cn(
                      'size-1.5 rounded-full',
                      currentPriority === 'Critical'
                        ? 'bg-red-500'
                        : currentPriority === 'Major'
                          ? 'bg-amber-500'
                          : currentPriority === 'Minor'
                            ? 'bg-sky-500'
                            : 'bg-slate-400'
                    )}
                  />
                  {currentPriority}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-gray-100 text-slate-600">
                  <Zap className="size-3" />
                  {currentMode}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent mx-6" />

        {/* Step Indicator */}
        <div className="px-6 pt-5 pb-2">
          <div className="flex items-center justify-between">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isCompleted = idx < currentStep;
              const isActive = idx === currentStep;
              const isClickable = idx <= currentStep;

              return (
                <div key={step.label} className="flex items-center flex-1 last:flex-none">
                  <button
                    type="button"
                    onClick={() => handleStepClick(idx)}
                    disabled={!isClickable}
                    className={cn(
                      'flex items-center gap-2.5 group transition-all',
                      isClickable ? 'cursor-pointer' : 'cursor-not-allowed'
                    )}
                  >
                    <div
                      className={cn(
                        'flex items-center justify-center size-9 rounded-xl transition-all duration-300 shrink-0',
                        isCompleted
                          ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25'
                          : isActive
                            ? 'bg-linear-to-br from-red-500 to-rose-600 text-white shadow-lg shadow-red-500/25'
                            : 'bg-gray-100 text-slate-400'
                      )}
                    >
                      {isCompleted ? (
                        <Check className="size-4" />
                      ) : (
                        <Icon className="size-4" />
                      )}
                    </div>
                    <div className="text-left hidden sm:block">
                      <p
                        className={cn(
                          'text-xs font-bold transition-colors',
                          isActive
                            ? 'text-slate-900'
                            : isCompleted
                              ? 'text-emerald-600'
                              : 'text-slate-400'
                        )}
                      >
                        {step.label}
                      </p>
                      <p
                        className={cn(
                          'text-[10px] mt-0.5 transition-colors',
                          isActive ? 'text-slate-500' : 'text-slate-400'
                        )}
                      >
                        {step.description}
                      </p>
                    </div>
                  </button>

                  {/* Connector Line */}
                  {idx < STEPS.length - 1 && (
                    <div className="flex-1 mx-3 hidden sm:block">
                      <div
                        className={cn(
                          'h-0.5 rounded-full transition-all duration-500',
                          idx < currentStep ? 'bg-emerald-300' : 'bg-gray-200'
                        )}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent mx-6" />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="p-6 text-sm font-medium text-slate-700"
        >
          {/* Step Errors */}
          {stepErrors[currentStep] && stepErrors[currentStep].length > 0 && (
            <div className="mb-5 flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
              <AlertTriangle className="size-4 text-red-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-red-800">Please fix the following:</p>
                <ul className="mt-1 space-y-0.5">
                  {stepErrors[currentStep].map((err, i) => (
                    <li key={i} className="text-[11px] text-red-600 flex items-center gap-1">
                      <span className="size-1 rounded-full bg-red-400 shrink-0" />
                      {err}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* ==================== STEP 0: Alert Configuration ==================== */}
          {currentStep === 0 && (
            <div className="space-y-6 animate-fade-in-up">
              {/* Mode Toggle */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center justify-center size-8 rounded-xl bg-red-50">
                    <Radio className="size-4 text-red-500" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Alert Mode
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Choose between standard broadcast or interactive polling
                    </p>
                  </div>
                </div>

                <form.Field
                  name="mode"
                  children={(field) => (
                    <div className="bg-gray-100 p-1 rounded-xl flex items-center gap-1 relative">
                      <div
                        className={cn(
                          'absolute top-1 bottom-1 w-[calc(50%-2px)] bg-white rounded-lg shadow-sm transition-all duration-300 ease-out',
                          field.state.value === 'Polling' ? 'left-[calc(50%+2px)]' : 'left-1'
                        )}
                      />
                      <button
                        type="button"
                        onClick={() => field.handleChange('Standard')}
                        className={cn(
                          'relative z-10 px-5 py-2 text-xs font-bold rounded-lg transition-colors',
                          field.state.value === 'Standard'
                            ? 'text-slate-900'
                            : 'text-slate-500 hover:text-slate-700'
                        )}
                      >
                        Standard
                      </button>
                      <button
                        type="button"
                        onClick={() => field.handleChange('Polling')}
                        className={cn(
                          'relative z-10 px-5 py-2 text-xs font-bold rounded-lg transition-colors',
                          field.state.value === 'Polling'
                            ? 'text-slate-900'
                            : 'text-slate-500 hover:text-slate-700'
                        )}
                      >
                        Polling
                      </button>
                    </div>
                  )}
                />
              </div>

              {/* Send to Staff & Popup Title */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <form.Field
                  name="targetStaffIds"
                  children={(field) => (
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
                        <Users className="size-3.5 text-slate-400" />
                        Send to Staff
                        <span className="text-red-400">*</span>
                      </label>
                      <div className="relative">
                        <select
                          value={field.state.value[0] || ''}
                          onChange={(e) => field.handleChange(e.target.value ? [e.target.value] : [])}
                          className={cn(
                            'w-full bg-gray-50/80 border border-gray-200 rounded-xl py-3 px-4 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 shadow-sm transition-all appearance-none cursor-pointer pr-10'
                          )}
                        >
                          <option value="">Select staff</option>
                          <option value="staff-all">All Staff</option>
                          <option value="all-field">All Field Staff</option>
                          <option value="dept-sec">Security Operations Team</option>
                          <option value="dept-hr">HR & Admin Team</option>
                        </select>
                        <ChevronsUpDown className="size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  )}
                />

                <form.Field
                  name="popupTitle"
                  children={(field) => (
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
                        <AlertTriangle className="size-3.5 text-slate-400" />
                        Popup Title
                        <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        placeholder="e.g., Security Alert Detected Nearby"
                        className="w-full bg-gray-50/80 border border-gray-200 rounded-xl py-3 px-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 focus:bg-white shadow-sm transition-all"
                      />
                    </div>
                  )}
                />
              </div>

              {/* Priority Selector */}
              <form.Field
                name="priority"
                children={(field) => (
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-3">
                      <AlertTriangle className="size-3.5 text-slate-400" />
                      Priority Level
                      <span className="text-red-400">*</span>
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {(['Critical', 'Major', 'Minor', 'Average'] as PriorityLevel[]).map((level) => {
                        const config = PRIORITY_CONFIG[level];
                        const isSelected = field.state.value === level;
                        return (
                          <button
                            key={level}
                            type="button"
                            onClick={() => field.handleChange(level)}
                            className={cn(
                              'relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200',
                              isSelected
                                ? cn('border-current shadow-md', config.color, config.bg, 'ring-1', config.ring)
                                : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50/50'
                            )}
                          >
                            {isSelected && (
                              <div className="absolute top-2 right-2">
                                <CheckCircle2 className={cn('size-4', config.color)} />
                              </div>
                            )}
                            <div
                              className={cn(
                                'flex items-center justify-center size-10 rounded-xl transition-all',
                                isSelected ? config.icon : 'bg-gray-100 text-slate-400'
                              )}
                            >
                              <AlertTriangle className="size-5" />
                            </div>
                            <span
                              className={cn(
                                'text-xs font-bold transition-colors',
                                isSelected ? config.color : 'text-slate-600'
                              )}
                            >
                              {level}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              />

              {/* Popup Description */}
              <form.Field
                name="popupDescription"
                children={(field) => (
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
                      <MessageSquare className="size-3.5 text-slate-400" />
                      Popup Description
                      <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="Describe the alert that will be shown to staff..."
                      className="w-full bg-gray-50/80 border border-gray-200 rounded-xl p-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 focus:bg-white shadow-sm transition-all resize-none"
                    />
                  </div>
                )}
              />
            </div>
          )}

          {/* ==================== STEP 1: Mobile Display ==================== */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-fade-in-up">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center size-8 rounded-xl bg-orange-50">
                  <MessageSquare className="size-4 text-orange-500" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Alert Details for Mobile Display
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Configure how the alert appears on staff mobile devices
                  </p>
                </div>
              </div>

              {/* Incident Section */}
              <div className="border border-gray-200/80 rounded-2xl p-5 space-y-4 bg-gray-50/30">
                <div className="flex items-center gap-2">
                  <div className="size-1.5 rounded-full bg-red-400" />
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Incident Information
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <form.Field
                    name="mobileDisplay.incidentTitle"
                    children={(field) => (
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                          Title 1 — Incident Title
                        </label>
                        <input
                          type="text"
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder="e.g., Civil Unrest Alert"
                          className="w-full bg-white border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all"
                        />
                      </div>
                    )}
                  />
                  <form.Field
                    name="mobileDisplay.incidentBody"
                    children={(field) => (
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                          Body 1
                        </label>
                        <textarea
                          rows={3}
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder="Describe the incident details..."
                          className="w-full bg-white border border-gray-200 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all resize-none"
                        />
                      </div>
                    )}
                  />
                </div>
              </div>

              {/* Timestamp */}
              <form.Field
                name="mobileDisplay.timestampMetadata"
                children={(field) => {
                  const currentValue = field.state.value;
                  const currentRisk = getRiskLevel(currentValue);

                  const handleInsertNow = () => {
                    const timestamp = formatCurrentTime(timestampFormat);
                    const risk = currentRisk ? ` — ${currentRisk}` : '';
                    field.handleChange(`${timestamp}${risk}`);
                  };

                  const handleFormatChange = (format: typeof timestampFormat) => {
                    setTimestampFormat(format);
                    const base = stripRiskLevel(currentValue);
                    const timestamp = formatCurrentTime(format);
                    const risk = currentRisk ? ` — ${currentRisk}` : '';
                    field.handleChange(base ? `${timestamp}${risk}` : `${timestamp}${risk}`);
                  };

                  const handleRiskToggle = (risk: string) => {
                    const base = stripRiskLevel(currentValue);
                    const newRisk = currentRisk === risk ? null : risk;
                    field.handleChange(newRisk ? `${base} — ${newRisk}` : base);
                  };

                  return (
                    <div className="border border-gray-200/80 rounded-2xl p-5 bg-gray-50/30 space-y-4">
                      {/* Header with Insert Now button */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="size-1.5 rounded-full bg-amber-400" />
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            Timestamp / Metadata
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleInsertNow}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-[11px] font-semibold hover:bg-amber-100 transition-colors border border-amber-200"
                        >
                          <Clock className="size-3" />
                          Insert Now
                        </button>
                      </div>

                      {/* Format Quick-Select Chips */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mr-1">
                          Format:
                        </span>
                        {(
                          [
                            { key: 'full' as const, label: 'Full datetime' },
                            { key: 'time' as const, label: 'Time only' },
                            { key: 'date' as const, label: 'Date only' },
                            { key: 'relative' as const, label: 'Relative' },
                          ]
                        ).map((fmt) => (
                          <button
                            key={fmt.key}
                            type="button"
                            onClick={() => handleFormatChange(fmt.key)}
                            className={cn(
                              'px-3 py-1 rounded-full text-[11px] font-semibold transition-all border',
                              timestampFormat === fmt.key
                                ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                                : 'bg-white text-slate-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                            )}
                          >
                            {fmt.label}
                          </button>
                        ))}
                      </div>

                      {/* Input */}
                      <div className="relative">
                        <Clock className="size-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={currentValue}
                          onChange={(e) => field.handleChange(e.target.value)}
                          placeholder="Click 'Insert Now' or type a custom timestamp"
                          className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-9 pr-3.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 transition-all"
                        />
                      </div>

                      {/* Risk Level Quick Tags */}
                      <div>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                          Risk Level (optional)
                        </p>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {RISK_LEVELS.map((risk) => {
                            const isActive = currentRisk === risk;
                            return (
                              <button
                                key={risk}
                                type="button"
                                onClick={() => handleRiskToggle(risk)}
                                className={cn(
                                  'px-3 py-1 rounded-full text-[11px] font-semibold transition-all border',
                                  isActive
                                    ? risk === 'Critical'
                                      ? 'bg-red-500 text-white border-red-500 shadow-sm'
                                      : risk === 'High Risk'
                                        ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                                        : risk === 'Medium Risk'
                                          ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                                          : 'bg-emerald-500 text-white border-emerald-500 shadow-sm'
                                    : 'bg-white text-slate-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                                )}
                              >
                                {risk}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Live Preview */}
                      {currentValue && (
                        <div className="bg-white border border-amber-200 rounded-xl p-3">
                          <p className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider mb-1.5">
                            Staff will see
                          </p>
                          <p className="text-xs text-slate-700 flex items-center gap-2">
                            <Clock className="size-3.5 text-amber-500 shrink-0" />
                            {currentValue}
                          </p>
                        </div>
                      )}

                      {/* Helper Text */}
                      <p className="text-[11px] text-slate-400">
                        Use &quot;Insert Now&quot; for current time, or type a custom timestamp.
                        Add a risk level tag to categorize the urgency.
                      </p>
                    </div>
                  );
                }}
              />

              {/* Recommendation & Summary */}
              <div className="border border-gray-200/80 rounded-2xl p-5 space-y-4 bg-gray-50/30">
                <div className="flex items-center gap-2">
                  <div className="size-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Recommendation & Summary
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <form.Field
                      name="mobileDisplay.recommendationTitle"
                      children={(field) => (
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                            Title 2 — Recommendation
                          </label>
                          <input
                            type="text"
                            value={field.state.value}
                            onChange={(e) => field.handleChange(e.target.value)}
                            placeholder="e.g., Safety Recommendations"
                            className="w-full bg-white border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all"
                          />
                        </div>
                      )}
                    />
                    <form.Field
                      name="mobileDisplay.recommendationBody"
                      children={(field) => (
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                            Body 2
                          </label>
                          <textarea
                            rows={2}
                            value={field.state.value}
                            onChange={(e) => field.handleChange(e.target.value)}
                            placeholder="Provide safety recommendations..."
                            className="w-full bg-white border border-gray-200 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all resize-none"
                          />
                        </div>
                      )}
                    />
                  </div>
                  <div className="space-y-3">
                    <form.Field
                      name="mobileDisplay.summaryTitle"
                      children={(field) => (
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                            Title 3 — Summary
                          </label>
                          <input
                            type="text"
                            value={field.state.value}
                            onChange={(e) => field.handleChange(e.target.value)}
                            placeholder="e.g., Incident Summary"
                            className="w-full bg-white border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-400 transition-all"
                          />
                        </div>
                      )}
                    />
                    <form.Field
                      name="mobileDisplay.summaryBody"
                      children={(field) => (
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                            Body 3
                          </label>
                          <textarea
                            rows={2}
                            value={field.state.value}
                            onChange={(e) => field.handleChange(e.target.value)}
                            placeholder="Provide a summary of the situation..."
                            className="w-full bg-white border border-gray-200 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all resize-none"
                          />
                        </div>
                      )}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== STEP 2: Delivery & Media ==================== */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-fade-in-up">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center size-8 rounded-xl bg-emerald-50">
                  <MapPin className="size-4 text-emerald-500" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Attachments & Delivery
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Upload files and choose how to deliver the alert
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {/* Left: Upload & Channels */}
                <div className="space-y-5">
                  {/* Drag & Drop File Upload */}
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
                      <Upload className="size-3.5 text-slate-400" />
                      Map Image / File
                      <span className="text-slate-400 font-normal">(optional)</span>
                    </label>
                    {form.state.values.attachmentFile ? (
                      <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                        <div className="flex items-center justify-center size-10 rounded-xl bg-emerald-100">
                          <FileImage className="size-5 text-emerald-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-800 truncate">
                            {form.state.values.attachmentFile.name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {(form.state.values.attachmentFile.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={removeFile}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={cn(
                          'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all',
                          isDragOver
                            ? 'border-emerald-400 bg-emerald-50/50'
                            : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50'
                        )}
                      >
                        <div
                          className={cn(
                            'flex items-center justify-center size-10 rounded-xl mx-auto mb-3 transition-colors',
                            isDragOver ? 'bg-emerald-100' : 'bg-gray-100'
                          )}
                        >
                          <Upload
                            className={cn(
                              'size-5 transition-colors',
                              isDragOver ? 'text-emerald-500' : 'text-slate-400'
                            )}
                          />
                        </div>
                        <p className="text-xs font-semibold text-slate-600">
                          {isDragOver ? 'Drop file here' : 'Click to upload or drag and drop'}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          PNG, JPG, PDF up to 10MB
                        </p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          className="hidden"
                          accept="image/*,.pdf"
                          onChange={handleFileSelect}
                        />
                      </div>
                    )}
                  </div>

                  {/* Delivery Channels */}
                  <form.Field
                    name="deliveryChannels"
                    children={(field) => {
                      const selected = field.state.value || [];
                      const toggleChannel = (ch: DeliveryChannel) => {
                        if (selected.includes(ch)) {
                          field.handleChange(selected.filter((c) => c !== ch));
                        } else {
                          field.handleChange([...selected, ch]);
                        }
                      };

                      return (
                        <div>
                          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2.5">
                            <Send className="size-3.5 text-slate-400" />
                            Delivery Channels
                            <span className="text-red-400">*</span>
                            {selected.length > 0 && (
                              <span className="ml-auto inline-flex items-center justify-center size-5 rounded-full bg-slate-900 text-white text-[10px] font-bold">
                                {selected.length}
                              </span>
                            )}
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {(['SMS', 'Push', 'Email'] as DeliveryChannel[]).map((ch) => {
                              const config = CHANNEL_CONFIG[ch];
                              const Icon = config.icon;
                              const isActive = selected.includes(ch);
                              return (
                                <button
                                  key={ch}
                                  type="button"
                                  onClick={() => toggleChannel(ch)}
                                  className={cn(
                                    'flex flex-col items-center gap-2 p-3.5 rounded-xl border-2 transition-all duration-200',
                                    isActive
                                      ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                                      : 'border-gray-100 bg-white text-slate-600 hover:border-gray-200 hover:bg-gray-50'
                                  )}
                                >
                                  <Icon
                                    className={cn(
                                      'size-5 transition-colors',
                                      isActive ? 'text-white' : 'text-slate-400'
                                    )}
                                  />
                                  <div className="text-center">
                                    <p
                                      className={cn(
                                        'text-xs font-bold',
                                        isActive ? 'text-white' : 'text-slate-700'
                                      )}
                                    >
                                      {config.label}
                                    </p>
                                    <p
                                      className={cn(
                                        'text-[10px] mt-0.5',
                                        isActive ? 'text-slate-300' : 'text-slate-400'
                                      )}
                                    >
                                      {config.description}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    }}
                  />
                </div>

                {/* Right: Safety Check Preview */}
                <div className="space-y-5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center justify-center size-8 rounded-xl bg-violet-50">
                      <Shield className="size-4 text-violet-500" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Safety Check Preview
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        How staff will see the safety check
                      </p>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                    <div className="bg-linear-to-br from-slate-800 to-slate-900 px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center justify-center size-6 rounded-lg bg-white/10">
                          <Shield className="size-3.5 text-white" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-white">Safety Check</p>
                          <p className="text-[10px] text-slate-400">Response required</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 space-y-4">
                      <div className="space-y-1.5">
                        <p className="text-sm font-bold text-slate-800">Are you safe?</p>
                        <p className="text-[11px] text-slate-400">
                          Please respond to confirm your safety status
                        </p>
                      </div>
                      <div className="space-y-2">
                        <button
                          type="button"
                          className="w-full flex items-center gap-3 bg-emerald-50 text-emerald-700 font-semibold text-xs px-4 py-3 rounded-xl border border-emerald-200"
                        >
                          <CheckCircle2 className="size-4" />
                          Yes, I am safe
                        </button>
                        <button
                          type="button"
                          className="w-full flex items-center gap-3 bg-red-50 text-red-700 font-semibold text-xs px-4 py-3 rounded-xl border border-red-200"
                        >
                          <AlertTriangle className="size-4" />
                          No, I need help
                        </button>
                        <button
                          type="button"
                          className="w-full flex items-center gap-3 bg-gray-50 text-slate-600 font-semibold text-xs px-4 py-3 rounded-xl border border-gray-200"
                        >
                          <MapPin className="size-4" />
                          Not in the area
                        </button>
                      </div>
                      <div className="pt-2 border-t border-gray-100">
                        <p className="text-[10px] text-slate-400 text-center">
                          Response will be logged with timestamp
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== STEP 3: Review & Send ==================== */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-fade-in-up">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center size-8 rounded-xl bg-violet-50">
                  <FileCheck className="size-4 text-violet-500" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Review Your Alert
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Verify all details before broadcasting to staff
                  </p>
                </div>
              </div>

              {/* Section 1: Alert Configuration Summary */}
              <div className="border border-gray-200 rounded-2xl overflow-hidden">
                <div className="bg-gray-50/70 px-5 py-3 flex items-center gap-2 border-b border-gray-100">
                  <AlertTriangle className="size-4 text-red-500" />
                  <span className="text-xs font-bold text-slate-700">Alert Configuration</span>
                  <span className="text-[10px] text-slate-400 ml-auto">Step 1</span>
                </div>
                <div className="p-5">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Mode</p>
                      <div className="flex items-center gap-1.5">
                        <Radio className="size-3 text-slate-500" />
                        <span className="text-xs font-bold text-slate-800">{currentMode}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Recipients</p>
                      <div className="flex items-center gap-1.5">
                        <Users className="size-3 text-slate-500" />
                        <span className="text-xs font-bold text-slate-800">
                          {STAFF_LABELS[form.state.values.targetStaffIds[0]] || 'None'}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Priority</p>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full',
                          currentPriority === 'Critical'
                            ? 'bg-red-100 text-red-600'
                            : currentPriority === 'Major'
                              ? 'bg-amber-100 text-amber-600'
                              : currentPriority === 'Minor'
                                ? 'bg-sky-100 text-sky-600'
                                : 'bg-slate-100 text-slate-600'
                        )}
                      >
                        <span
                          className={cn(
                            'size-1.5 rounded-full',
                            currentPriority === 'Critical'
                              ? 'bg-red-500'
                              : currentPriority === 'Major'
                                ? 'bg-amber-500'
                                : currentPriority === 'Minor'
                                  ? 'bg-sky-500'
                                  : 'bg-slate-400'
                          )}
                        />
                        {currentPriority}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Delivery</p>
                      <div className="flex items-center gap-1 flex-wrap">
                        {currentChannels.map((ch) => (
                          <span key={ch} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-slate-600">
                            {ch}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-gray-100 space-y-2">
                    <div>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Popup Title</p>
                      <p className="text-sm font-bold text-slate-900">{form.state.values.popupTitle || '—'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Description</p>
                      <p className="text-xs text-slate-600 bg-gray-50 rounded-xl p-3 leading-relaxed">
                        {form.state.values.popupDescription || '—'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Mobile Display Summary */}
              <div className="border border-gray-200 rounded-2xl overflow-hidden">
                <div className="bg-gray-50/70 px-5 py-3 flex items-center gap-2 border-b border-gray-100">
                  <MessageSquare className="size-4 text-orange-500" />
                  <span className="text-xs font-bold text-slate-700">Mobile Display Content</span>
                  <span className="text-[10px] text-slate-400 ml-auto">Step 2</span>
                </div>
                <div className="p-5 space-y-4">
                  {/* Incident */}
                  <div className="bg-red-50/50 border border-red-100 rounded-xl p-3.5">
                    <div className="flex items-center gap-1.5 mb-2">
                      <div className="size-1.5 rounded-full bg-red-400" />
                      <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider">Incident</span>
                    </div>
                    <p className="text-xs font-bold text-slate-800">{form.state.values.mobileDisplay.incidentTitle || '—'}</p>
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{form.state.values.mobileDisplay.incidentBody || '—'}</p>
                  </div>

                  {/* Timestamp */}
                  <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3.5">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Clock className="size-3 text-amber-500" />
                      <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Timestamp</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700">{form.state.values.mobileDisplay.timestampMetadata || '—'}</p>
                  </div>

                  {/* Recommendation & Summary side by side */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3.5">
                      <div className="flex items-center gap-1.5 mb-2">
                        <div className="size-1.5 rounded-full bg-emerald-400" />
                        <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Recommendation</span>
                      </div>
                      <p className="text-xs font-bold text-slate-800">{form.state.values.mobileDisplay.recommendationTitle || '—'}</p>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{form.state.values.mobileDisplay.recommendationBody || '—'}</p>
                    </div>
                    <div className="bg-sky-50/50 border border-sky-100 rounded-xl p-3.5">
                      <div className="flex items-center gap-1.5 mb-2">
                        <div className="size-1.5 rounded-full bg-sky-400" />
                        <span className="text-[10px] font-bold text-sky-600 uppercase tracking-wider">Summary</span>
                      </div>
                      <p className="text-xs font-bold text-slate-800">{form.state.values.mobileDisplay.summaryTitle || '—'}</p>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{form.state.values.mobileDisplay.summaryBody || '—'}</p>
                    </div>
                  </div>

                  {/* Attachment */}
                  {form.state.values.attachmentFile && (
                    <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3 border border-gray-200">
                      <div className="flex items-center justify-center size-8 rounded-lg bg-gray-200">
                        <FileImage className="size-4 text-slate-500" />
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold text-slate-700">{form.state.values.attachmentFile.name}</p>
                        <p className="text-[10px] text-slate-400">{(form.state.values.attachmentFile.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Section 3: Polling Questions (only in Polling mode) */}
              {currentMode === 'Polling' && (
                <form.Subscribe
                  selector={(state) => state.values.pollingQuestions}
                  children={(pollingQuestions) => {
                    const questions = pollingQuestions || [];
                    return (
                      <div className="border border-indigo-200/60 rounded-2xl overflow-hidden">
                        <div className="bg-indigo-50/50 px-5 py-3 flex items-center gap-2 border-b border-indigo-100/60">
                          <Radio className="size-4 text-indigo-600" />
                          <span className="text-xs font-bold text-slate-700">Polling Questions</span>
                          <span className="text-[10px] text-slate-400 ml-auto">Step 3</span>
                          <button
                            type="button"
                            onClick={() => {
                              const newQ: PollingQuestionItem = {
                                id: `q-${Date.now()}`,
                                questionText: '',
                                presetTemplate: 'help-check',
                                options: PRESET_OPTIONS_MAP['help-check'].labels,
                                responseOptions: PRESET_OPTIONS_MAP['help-check'].responseOptions,
                              };
                              form.setFieldValue('pollingQuestions', [...questions, newQ]);
                            }}
                            className="ml-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                          >
                            <Plus className="size-3" />
                            Add
                          </button>
                        </div>

                        <div className="divide-y divide-indigo-100/60">
                          {questions.map((q, idx) => {
                            return (
                              <div key={q.id} className="px-5 py-4 space-y-3 bg-white">
                                {/* Question Header */}
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2.5">
                                    <span className="flex items-center justify-center size-6 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-bold">
                                      {idx + 1}
                                    </span>
                                    <input
                                      type="text"
                                      value={q.questionText}
                                      onChange={(e) => {
                                        const updated = [...questions];
                                        updated[idx] = { ...updated[idx], questionText: e.target.value };
                                        form.setFieldValue('pollingQuestions', updated);
                                      }}
                                      placeholder="e.g., Do you need assistance?"
                                      className="flex-1 bg-transparent border-b border-transparent text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-300 transition-colors py-0.5"
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      form.setFieldValue('pollingQuestions', questions.filter((_, i) => i !== idx));
                                    }}
                                    className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                                  >
                                    <Trash2 className="size-3.5" />
                                  </button>
                                </div>

                                {/* Template Selector */}
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider shrink-0">Template:</span>
                                  <div className="relative flex-1">
                                    <select
                                      value={q.presetTemplate}
                                      onChange={(e) => {
                                        const updated = [...questions];
                                        const preset = PRESET_OPTIONS_MAP[e.target.value];
                                        updated[idx] = {
                                          ...updated[idx],
                                          presetTemplate: e.target.value,
                                          options: preset?.labels || [],
                                          responseOptions: preset?.responseOptions || [],
                                        };
                                        form.setFieldValue('pollingQuestions', updated);
                                      }}
                                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-1.5 px-3 text-[11px] text-slate-700 appearance-none focus:outline-none focus:ring-1 focus:ring-indigo-400 pr-8 transition-all cursor-pointer"
                                    >
                                      <option value="help-check">Safety Check</option>
                                      <option value="acknowledge-escalate">Acknowledge / Escalate</option>
                                      <option value="yes-no">Binary (Yes / No)</option>
                                    </select>
                                    <ChevronDown className="size-3.5 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                                  </div>
                                </div>

                                {/* Response Options - Individual Cards */}
                                <div className="space-y-2">
                                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                                    Response Options ({q.responseOptions.length})
                                  </p>
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    {q.responseOptions.map((opt, oIdx) => {
                                      const colors = [
                                        { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', dot: 'bg-emerald-400', input: 'focus:ring-emerald-400' },
                                        { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', dot: 'bg-red-400', input: 'focus:ring-red-400' },
                                        { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', dot: 'bg-amber-400', input: 'focus:ring-amber-400' },
                                      ];
                                      const color = colors[oIdx % colors.length];
                                      return (
                                        <div
                                          key={oIdx}
                                          className={cn('flex items-center gap-2 rounded-xl border p-2.5 transition-all', color.bg, color.border)}
                                        >
                                          <span className={cn('size-2 rounded-full shrink-0', color.dot)} />
                                          <input
                                            type="text"
                                            value={opt.label}
                                            onChange={(e) => {
                                              const updated = [...questions];
                                              const newOpts = [...updated[idx].responseOptions];
                                              newOpts[oIdx] = { ...newOpts[oIdx], label: e.target.value, value: e.target.value.toLowerCase().replace(/\s+/g, '_') };
                                              updated[idx] = { ...updated[idx], responseOptions: newOpts };
                                              form.setFieldValue('pollingQuestions', updated);
                                            }}
                                            className={cn('flex-1 bg-transparent text-[11px] font-semibold focus:outline-none focus:ring-1 rounded px-1.5 py-0.5 transition-all', color.text, color.input)}
                                          />
                                          <span className="text-[9px] text-slate-400 font-mono shrink-0">
                                            {opt.value}
                                          </span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                  <p className="text-[10px] text-slate-400 italic">
                                    Each option is sent separately to backend as {'{'} value, label {'}'} pairs
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {questions.length === 0 && (
                          <div className="px-5 py-8 text-center bg-white">
                            <div className="flex items-center justify-center size-10 rounded-xl bg-indigo-50 mx-auto mb-2">
                              <Plus className="size-5 text-indigo-400" />
                            </div>
                            <p className="text-xs font-semibold text-slate-600">No questions yet</p>
                            <p className="text-[11px] text-slate-400 mt-1">
                              Add polling questions to collect responses from staff
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  }}
                />
              )}

            </div>
          )}

          {/* ==================== Navigation Footer ==================== */}
          <div className="flex items-center justify-between pt-6 mt-6 border-t border-gray-100">
            <div>
              {currentStep > 0 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-slate-600 hover:bg-gray-50 hover:text-slate-800 shadow-sm transition-all flex items-center gap-2"
                >
                  <ArrowLeft className="size-3.5" />
                  Back
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {/* Step Progress Dots (mobile) */}
              <div className="flex items-center gap-1.5 sm:hidden">
                {STEPS.map((_, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      'size-2 rounded-full transition-all',
                      idx === currentStep
                        ? 'bg-red-500 w-5'
                        : idx < currentStep
                          ? 'bg-emerald-400'
                          : 'bg-gray-300'
                    )}
                  />
                ))}
              </div>

              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2.5 rounded-xl bg-linear-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white text-xs font-bold shadow-lg shadow-red-500/25 hover:shadow-xl hover:shadow-red-500/30 transition-all flex items-center gap-2"
                >
                  Continue
                  <ArrowRight className="size-3.5" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setIsPreviewOpen(true)}
                    className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-slate-600 hover:bg-gray-50 hover:text-slate-800 shadow-sm transition-all flex items-center gap-2"
                  >
                    <Eye className="size-3.5" />
                    Preview
                  </button>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="px-7 py-2.5 rounded-xl bg-linear-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white text-xs font-bold shadow-lg shadow-red-500/25 hover:shadow-xl hover:shadow-red-500/30 transition-all flex items-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isPending ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Send className="size-3.5" />
                    )}
                    {isPending ? 'Sending...' : 'Send Alert'}
                  </button>
                </>
              )}
            </div>
          </div>
        </form>
      </div>

      <AlertPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        formData={form.state.values}
      />
    </div>
  );
}

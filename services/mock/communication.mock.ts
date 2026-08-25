import type {
  BroadcastRecord,
  ChatMessage,
  CreateMessageFormValues,
  CreateMessageResponse,
  GroupChatItem,
  MessageTemplate,
  RecipientBadge,
  ScheduledDraftRecord,
} from '@/types/communication';

export const mockStaffList: RecipientBadge[] = [
  { id: 's-1', name: 'Ava Johnson', initials: 'AJ', type: 'individual' },
  { id: 's-2', name: 'Liam Patel', initials: 'LP', type: 'individual' },
  { id: 's-3', name: 'Sophia Chen', initials: 'SC', type: 'individual' },
  { id: 's-4', name: 'Noah Williams', initials: 'NW', type: 'individual' },
  { id: 's-5', name: 'Mia Rodriguez', initials: 'MR', type: 'individual' },
  { id: 's-6', name: 'Ethan Smith', initials: 'ES', type: 'individual' },
  { id: 's-7', name: 'Olivia Brown', initials: 'OB', type: 'individual' },
  { id: 's-8', name: 'Daniel Kim', initials: 'DK', type: 'individual' },
];

export const mockTeamList: RecipientBadge[] = [
  { id: 't-1', name: 'Jijiga Team', initials: 'JT', type: 'team' },
  { id: 't-2', name: 'Addis HQ Security', initials: 'AH', type: 'team' },
  { id: 't-3', name: 'Field Ops Team', initials: 'FO', type: 'team' },
  { id: 't-4', name: 'Warehouse Crew', initials: 'WC', type: 'team' },
];

export const mockLocations = ['Jijiga Branch', 'Addis HQ', 'Bahir Dar Branch'];
export const mockDepartments = ['Field Ops', 'Security', 'Logistics', 'HR & Admin'];

export const mockMessageTemplates: MessageTemplate[] = [
  {
    id: 'tmpl-1',
    label: '🚨 Emergency Lockdown Alert',
    description: 'Immediate lockdown broadcast for security threats or facility breaches.',
    title: 'EMERGENCY: Immediate Facility Lockdown Initiated',
    content:
      'ATTENTION ALL PERSONNEL: An emergency security lockdown has been initiated for the main facility. Proceed to nearest safe room immediately. Stand by for guard clearance.',
    priority: 'Critical',
    deliveryChannels: ['SMS', 'Push', 'Voice', 'Email'],
    messageType: 'Mass Message',
  },
  {
    id: 'tmpl-2',
    label: '🛠️ Gate & Facility Maintenance',
    description: 'Notice for scheduled gate closures and system maintenance.',
    title: 'NOTICE: Gate 3 & South Access Corridor Closed for Maintenance',
    content:
      'Please be advised that Gate 3 and the South Corridor will be closed for barrier sensor maintenance today from 14:00 to 17:00. Please reroute via Gate 1.',
    priority: 'Normal',
    deliveryChannels: ['Push', 'Email'],
    messageType: 'Targeted Message',
  },
  {
    id: 'tmpl-3',
    label: '🔄 Shift Change & Guard Handover',
    description: 'Routine handover instructions for incoming field and gate ops.',
    title: 'SECURITY HANDOVER: Evening Shift Briefing & Badge Check',
    content:
      'All evening shift security officers report to Command Desk A for badge verification and vehicle patrol assignment by 17:45.',
    priority: 'High',
    deliveryChannels: ['SMS', 'Push'],
    messageType: 'Targeted Message',
  },
  {
    id: 'tmpl-4',
    label: '🌧️ Severe Weather Warning',
    description: 'Travel advisory alert for severe weather or road hazards.',
    title: 'WEATHER ADVISORY: Flash Flood Warning on Eastern Transport Route',
    content:
      'Heavy rainfall reported along the Adama-Jijiga corridor. All field convoys delay departure by 60 minutes until highway safety assessment completes.',
    priority: 'High',
    deliveryChannels: ['SMS', 'Push', 'Email'],
    messageType: 'Mass Message',
  },
];

export const mockGroupChatsList: GroupChatItem[] = [
  {
    id: 'chat-1',
    groupCategory: 'Border Field Assessment',
    title: 'Incident Response Team',
    lastMessageSnippet: 'Perimeter sweep complete, all clear on sector 4.',
    avatarInitials: 'IR',
    timestamp: '2025-11-04',
    unreadCount: 3,
  },
  {
    id: 'chat-2',
    groupCategory: 'Addis HQ -> Adama Branch Inspection',
    title: 'Field Operations Central',
    lastMessageSnippet: 'ETA for the convoy is 14:30 at the Adama checkpoint.',
    avatarInitials: 'FO',
    timestamp: '2025-11-03',
    unreadCount: 5,
  },
  {
    id: 'chat-3',
    groupCategory: 'Addis HQ -> Adama Branch Inspection',
    title: 'Adama Convoy Drivers',
    lastMessageSnippet: 'Route cleared, switching to the northern bypass.',
    avatarInitials: 'AC',
    timestamp: '2025-11-03',
    unreadCount: 2,
  },
  {
    id: 'chat-4',
    groupCategory: 'Warehouse Safety Audit',
    title: 'Warehouse Audit Crew',
    lastMessageSnippet: 'Shelf loading inspected, fire exits verified.',
    avatarInitials: 'WA',
    timestamp: '2025-11-02',
  },
  {
    id: 'chat-5',
    groupCategory: 'Regional Supply Run',
    title: 'Supply Run Team',
    lastMessageSnippet: 'Consignment manifests uploaded for the southern route.',
    avatarInitials: 'SR',
    timestamp: '2025-11-01',
    unreadCount: 1,
  },
  {
    id: 'chat-6',
    groupCategory: 'Not linked to a trip',
    title: 'All Staff Broadcast',
    lastMessageSnippet: 'Weekly safety briefing scheduled for Friday 09:00.',
    avatarInitials: 'AS',
    timestamp: '2025-10-30',
  },
];

export const mockChatMessagesMap: Record<string, ChatMessage[]> = {
  'chat-1': [
    {
      id: 'm-101',
      chatId: 'chat-1',
      senderName: 'Ava Johnson',
      senderAvatar: 'AJ',
      senderRole: 'Lead Security Officer',
      content: 'Dispatch team deployed to Sector 4 after automated perimeter motion trigger.',
      timestamp: '10:14 AM',
      isMe: false,
    },
    {
      id: 'm-102',
      chatId: 'chat-1',
      senderName: 'Liam Patel',
      senderAvatar: 'LP',
      senderRole: 'Field Operations',
      content: 'Understood. CCTV Feed 04 shows wildlife activity near fence line.',
      timestamp: '10:17 AM',
      isMe: false,
    },
    {
      id: 'm-103',
      chatId: 'chat-1',
      senderName: 'Command Operator (You)',
      senderAvatar: 'CO',
      senderRole: 'Safety Operator',
      content: 'Confirmed. Perimeter sweep complete, all clear on sector 4.',
      timestamp: '10:22 AM',
      isMe: true,
      attachments: [{ name: 'Perimeter_Log_Sector4.pdf', size: '1.2 MB', type: 'PDF' }],
    },
  ],
  'chat-2': [
    {
      id: 'm-201',
      chatId: 'chat-2',
      senderName: 'Sophia Chen',
      senderAvatar: 'SC',
      senderRole: 'Convoy Lead',
      content: 'Convoy departed Addis HQ at 12:00 PM with 3 escort vehicles.',
      timestamp: '12:05 PM',
      isMe: false,
    },
    {
      id: 'm-202',
      chatId: 'chat-2',
      senderName: 'Command Operator (You)',
      senderAvatar: 'CO',
      senderRole: 'Safety Operator',
      content: 'Received. Tracking GPS telemetry in real-time. Speeds within safe limits.',
      timestamp: '12:15 PM',
      isMe: true,
    },
    {
      id: 'm-203',
      chatId: 'chat-2',
      senderName: 'Sophia Chen',
      senderAvatar: 'SC',
      senderRole: 'Convoy Lead',
      content: 'ETA for the convoy is 14:30 at the Adama checkpoint.',
      timestamp: '01:10 PM',
      isMe: false,
    },
  ],
};

export const mockBroadcastHistoryList: BroadcastRecord[] = [
  {
    id: 'br-101',
    title: 'CRITICAL ALERT: Emergency Fire Evacuation Drill - Addis HQ',
    messageType: 'Mass Message',
    priority: 'Critical',
    deliveryChannels: ['SMS', 'Push', 'Voice', 'Email'],
    sentAt: '2025-11-04 09:30 AM',
    sentBy: 'Safety Officer - Daniel Kim',
    recipientCount: 245,
    deliveredCount: 242,
    readCount: 230,
    status: 'Completed',
    content:
      'Mandatory building evacuation drill commenced at Addis HQ. Please evacuate via North and East stairwells immediately.',
    recipientsDetail: [
      { id: 'r-1', name: 'Ava Johnson', department: 'Security', channel: 'Push', status: 'Read', deliveredAt: '09:30:12 AM' },
      { id: 'r-2', name: 'Liam Patel', department: 'Field Ops', channel: 'SMS', status: 'Read', deliveredAt: '09:30:15 AM' },
      { id: 'r-3', name: 'Sophia Chen', department: 'Logistics', channel: 'Email', status: 'Delivered', deliveredAt: '09:30:20 AM' },
      { id: 'r-4', name: 'Noah Williams', department: 'HR & Admin', channel: 'Voice', status: 'Failed', deliveredAt: '-' },
    ],
  },
  {
    id: 'br-102',
    title: 'Maintenance Update: Biometric Scanner Calibration at Gate 1',
    messageType: 'Targeted Message',
    priority: 'Normal',
    deliveryChannels: ['Push', 'Email'],
    sentAt: '2025-11-02 02:15 PM',
    sentBy: 'IT Infrastructure Lead',
    recipientCount: 88,
    deliveredCount: 88,
    readCount: 76,
    status: 'Completed',
    content:
      'Biometric scanners at Gate 1 are undergoing calibration between 15:00 and 16:30. RFID badge scanning remains active.',
  },
  {
    id: 'br-103',
    title: 'SECURITY WARNING: Flash Flood Transport Advisory',
    messageType: 'Mass Message',
    priority: 'High',
    deliveryChannels: ['SMS', 'Push'],
    sentAt: '2025-10-29 11:00 AM',
    sentBy: 'Field Ops Dispatcher',
    recipientCount: 160,
    deliveredCount: 154,
    readCount: 141,
    status: 'Completed',
    content:
      'Flooding detected near Sector B bridge crossing. Field teams hold positions until safety vehicle validates clearance.',
  },
];

export const mockScheduledDraftsList: ScheduledDraftRecord[] = [
  {
    id: 'sd-01',
    title: 'Upcoming Scheduled Inspection: Bahir Dar Substation Access',
    priority: 'High',
    scheduledFor: '2025-11-10 08:00 AM',
    isDraft: false,
    updatedAt: '2025-11-04',
    content: 'Scheduled maintenance and access audit for Bahir Dar Substation Gate A. Ensure badging protocol compliance.',
    deliveryChannels: ['Push', 'Email'],
    recipientCount: 42,
  },
  {
    id: 'sd-02',
    title: 'DRAFT: Monthly Health & Safety Protocol Review Announcement',
    priority: 'Normal',
    isDraft: true,
    updatedAt: '2025-11-03',
    content: 'Draft content outlining updated safety guidelines for chemical storage facilities and PPE compliance.',
    deliveryChannels: ['Email'],
    recipientCount: 120,
  },
];

export const fetchMockGroupChats = async (): Promise<GroupChatItem[]> => {
  return new Promise((resolve) => setTimeout(() => resolve(mockGroupChatsList), 300));
};

export const fetchMockChatMessages = async (chatId: string): Promise<ChatMessage[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockChatMessagesMap[chatId] || [
        {
          id: `m-gen-1`,
          chatId,
          senderName: 'System Bot',
          senderAvatar: 'SB',
          senderRole: 'Automated Log',
          content: 'Channel created. Secure communication channel initialized.',
          timestamp: '08:00 AM',
          isMe: false,
        },
      ]);
    }, 300);
  });
};

export const sendMockChatMessage = async (
  chatId: string,
  content: string
): Promise<ChatMessage> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newMessage: ChatMessage = {
        id: `m-${Date.now()}`,
        chatId,
        senderName: 'Command Operator (You)',
        senderAvatar: 'CO',
        senderRole: 'Safety Operator',
        content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: true,
      };
      if (!mockChatMessagesMap[chatId]) {
        mockChatMessagesMap[chatId] = [];
      }
      mockChatMessagesMap[chatId].push(newMessage);
      resolve(newMessage);
    }, 200);
  });
};

export const fetchMockBroadcastHistory = async (): Promise<BroadcastRecord[]> => {
  return new Promise((resolve) => setTimeout(() => resolve(mockBroadcastHistoryList), 300));
};

export const fetchMockScheduledDrafts = async (): Promise<ScheduledDraftRecord[]> => {
  return new Promise((resolve) => setTimeout(() => resolve(mockScheduledDraftsList), 300));
};

export const saveMockDraft = async (
  payload: CreateMessageFormValues & { isDraft?: boolean; scheduledFor?: string }
): Promise<ScheduledDraftRecord> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const isDraft = payload.isDraft ?? true;
      const newRecord: ScheduledDraftRecord = {
        id: `${isDraft ? 'draft' : 'sched'}-${Date.now()}`,
        title: payload.title || (isDraft ? 'Untitled Draft' : 'Scheduled Broadcast'),
        priority: payload.priority,
        isDraft,
        scheduledFor: payload.scheduledFor,
        updatedAt: 'Just now',
        content: payload.content,
        deliveryChannels: payload.deliveryChannels,
        recipientCount: payload.recipients.length,
        messageType: payload.messageType,
        recipients: payload.recipients,
      };
      mockScheduledDraftsList.unshift(newRecord);
      resolve(newRecord);
    }, 400);
  });
};

export const submitCreateMessage = async (
  _payload: CreateMessageFormValues
): Promise<CreateMessageResponse> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        messageId: `MSG-${Math.floor(100000 + Math.random() * 900000)}`,
        timestamp: new Date().toISOString(),
      });
    }, 700);
  });
};



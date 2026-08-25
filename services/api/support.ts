import { apiClient, ApiError } from '@/lib/api';
import type { ApiResponse } from '@/types/staff-tracking-api';
import type {
  SupportTicket,
  KnowledgeBaseItem,
  FaqItem,
  SupportActivityLog,
  SupportStatus,
  SupportCategory,
  SupportPriority,
} from '@/types/support';
import type { FaqItemRecord, FaqSummaryMetrics } from '@/types/faq';
import type { PublishedArticle, KnowledgeBaseFeatureStep } from '@/types/knowledge-base';
import type { ReportedBugItem, BugSeverity, BugStatus, BugInternalNote } from '@/types/bugs';
import type { ContactMessage, ContactScoreCategory } from '@/types/contact-messages';

import {
  fetchSupportData as fetchSupportDataMock,
  mockSupportTickets,
} from '../mock/support.mock';
import { fetchFaqData as fetchFaqDataMock, createFaqApi as createFaqMock, mockFaqItems } from '../mock/faq.mock';
import {
  fetchKnowledgeBaseData as fetchKbMock,
  createArticleApi as createKbMock,
  mockPublishedArticles,
  mockFeatureSteps,
} from '../mock/knowledge-base.mock';
import { fetchReportedBugs as fetchBugsMock, createBugApi as createBugMock, mockReportedBugs } from '../mock/bugs.mock';
import { fetchContactMessages as fetchContactMock, mockContactMessages } from '../mock/contact-messages.mock';

function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK === 'true';
}

function toApiError(error: unknown, message: string): ApiError {
  return error instanceof ApiError ? error : new ApiError(message, 0, error);
}

// Backend wraps collection responses in { data: [...], meta }; tolerate bare arrays too.
function unwrapList<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res;
  const body = res as { data?: T[] };
  if (Array.isArray(body?.data)) return body.data;
  return [];
}

type AnyRecord = Record<string, unknown>;

function str(v: unknown, fallback = ''): string {
  if (typeof v === 'string') return v;
  if (typeof v === 'number') return String(v);
  return fallback;
}

function optStr(v: unknown): string | undefined {
  return typeof v === 'string' ? v : undefined;
}

function num(v: unknown, fallback = 0): number {
  if (typeof v === 'number' && !isNaN(v)) return v;
  if (typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v))) return Number(v);
  return fallback;
}

function dateStr(v: unknown, fallback: string): string {
  if (typeof v === 'string' && v) {
    const d = new Date(v);
    if (!isNaN(d.getTime())) return d.toLocaleDateString('en-US');
  }
  return fallback;
}

type TicketMessageLike = SupportTicket['messages'] extends Array<infer M> ? M : never;

function normalizeTicket(raw: AnyRecord, index: number): SupportTicket {
  const requesterName =
    str(raw.requesterName) || str((raw.requester as AnyRecord | undefined)?.name) || 'Unknown';
  const messages = Array.isArray(raw.messages) ? raw.messages : [];
  return {
    id: str(raw.id, `ticket-${index}`),
    ticketCode: str(raw.ticketCode) || str(raw.code, `SUP-${index + 1}`),
    title: str(raw.title) || str(raw.subject, 'Untitled ticket'),
    requesterName,
    requesterEmail:
      str(raw.requesterEmail) || str((raw.requester as AnyRecord | undefined)?.email),
    requesterInitials: requesterName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase(),
    category: (str(raw.category, 'General Inquiry')) as SupportCategory,
    priority: (str(raw.priority, 'Medium')) as SupportPriority,
    status: (str(raw.status, 'Open')) as SupportStatus,
    assignedTo: str(raw.assignedTo, 'Unassigned'),
    dateFormatted: str(raw.dateFormatted) || dateStr(raw.createdAt, 'Just now'),
    description: str(raw.description),
    messages: messages.map(
      (m: AnyRecord): TicketMessageLike =>
        ({
          id: str(m.id, `msg-${index}-${Math.random()}`),
          senderName: str(m.senderName) || str((m.sender as AnyRecord | undefined)?.name, 'Unknown'),
          senderRole: str(m.senderRole) || str((m.sender as AnyRecord | undefined)?.role, 'agent'),
          timestamp: str(m.timestamp) || dateStr(m.createdAt, ''),
          content: str(m.content) || str(m.text),
        }) as TicketMessageLike
    ),
  } as SupportTicket;
}

// ----------------------------------------------------
// 1. SUPPORT TICKETS & ACTIVITY LOGS APIs
// ----------------------------------------------------

async function fetchTicketsReal(): Promise<SupportTicket[]> {
  const res = await apiClient<ApiResponse<AnyRecord[]>>('/support/tickets');
  return unwrapList<AnyRecord>(res).map(normalizeTicket);
}

export async function fetchSupportDataApi(): Promise<{
  tickets: SupportTicket[];
  kb: KnowledgeBaseItem[];
  faqs: FaqItem[];
}> {
  if (isMockMode()) {
    return fetchSupportDataMock();
  }
  try {
    const [tickets, kbArticles, faqData] = await Promise.all([
      fetchTicketsReal(),
      fetchKnowledgeBaseArticles(),
      fetchFaqsReal(),
    ]);

    // The support landing page shows KB categories with article counts.
    const kbCategories = new Map<string, KnowledgeBaseItem>();
    for (const article of kbArticles) {
      const existing = kbCategories.get(article.category);
      if (existing) {
        existing.articlesCount += 1;
      } else {
        kbCategories.set(article.category, {
          id: article.category.toLowerCase().replace(/\s+/g, '-'),
          title: article.category,
          articlesCount: 1,
        });
      }
    }

    return {
      tickets,
      kb: Array.from(kbCategories.values()),
      faqs: faqData.faqs.map((f) => ({ id: f.id, question: f.question })),
    };
  } catch (error) {
    console.error('[Support API] Error fetching support data:', error);
    throw toApiError(error, 'Failed to fetch support data');
  }
}

export async function createSupportTicketApi(payload: {
  title: string;
  requesterName: string;
  requesterEmail: string;
  category: SupportCategory;
  priority?: SupportPriority;
  description?: string;
}): Promise<SupportTicket> {
  if (isMockMode()) {
    const newTicket: SupportTicket = {
      id: `sup-${Date.now()}`,
      ticketCode: `SUP-${Math.floor(1000 + Math.random() * 9000)}`,
      title: payload.title,
      requesterName: payload.requesterName,
      requesterEmail: payload.requesterEmail,
      requesterInitials: payload.requesterName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase(),
      category: payload.category,
      priority: payload.priority || 'Medium',
      status: 'Open',
      assignedTo: 'Unassigned',
      dateFormatted: 'Just now',
      description: payload.description,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderName: payload.requesterName,
          senderRole: 'requester',
          timestamp: 'Just now',
          content: payload.description || payload.title,
        },
      ],
    };
    mockSupportTickets.unshift(newTicket);
    return newTicket;
  }
  try {
    const res = await apiClient<ApiResponse<AnyRecord>>('/support/tickets', {
      method: 'POST',
      body: payload,
    });
    const created = normalizeTicket((res.data ?? {}) as AnyRecord, 0);
    if (!created.id) {
      throw new ApiError('Create ticket returned no id', 0, res);
    }
    return created;
  } catch (error) {
    console.error('[Support API] Error creating ticket:', error);
    throw toApiError(error, 'Failed to create support ticket');
  }
}

export async function replySupportTicketApi(
  ticketId: string,
  text: string,
  newStatus?: SupportStatus
): Promise<SupportTicket> {
  if (isMockMode()) {
    const ticket = mockSupportTickets.find((t) => t.id === ticketId);
    if (ticket) {
      if (!ticket.messages) ticket.messages = [];
      ticket.messages.push({
        id: `msg-${Date.now()}`,
        senderName: 'You (Support Agent)',
        senderRole: 'agent',
        timestamp: 'Just now',
        content: text,
      });
      if (newStatus) ticket.status = newStatus;
      return ticket;
    }
    return mockSupportTickets[0];
  }
  try {
    const res = await apiClient<ApiResponse<Record<string, unknown>>>(
      `/support/tickets/${ticketId}/messages`,
      {
        method: 'POST',
        body: { text, status: newStatus },
      }
    );
    // Backend returns the created message; compose a partial ticket around it
    // since the full ticket lives in the React Query cache.
    const msg = (res.data ?? {}) as AnyRecord;
    const message: TicketMessageLike = {
      id: str(msg.id, `msg-${Date.now()}`),
      senderName: str(msg.senderName, 'You (Support Agent)'),
      senderRole: str(msg.senderRole, 'agent'),
      timestamp: str(msg.timestamp, 'Just now'),
      content: str(msg.content) || str(msg.text) || text,
    } as TicketMessageLike;
    return {
      id: ticketId,
      messages: [message],
      ...(newStatus ? { status: newStatus } : {}),
    } as unknown as SupportTicket;
  } catch (error) {
    console.error('[Support API] Error replying to ticket:', error);
    throw toApiError(error, 'Failed to reply to ticket');
  }
}

export async function bulkUpdateTicketStatusApi(
  ticketIds: string[],
  status: SupportStatus
): Promise<{ updatedCount: number }> {
  if (isMockMode()) {
    ticketIds.forEach((id) => {
      const t = mockSupportTickets.find((item) => item.id === id);
      if (t) t.status = status;
    });
    return { updatedCount: ticketIds.length };
  }
  try {
    const res = await apiClient<{ updatedCount?: number; updated?: number; data?: { updatedCount?: number; updated?: number } }>(
      '/support/tickets/bulk-status',
      {
        method: 'PATCH',
        body: { ticketIds, status },
      }
    );
    const count = res.updatedCount ?? res.updated ?? (res.data?.updatedCount ?? res.data?.updated);
    return { updatedCount: typeof count === 'number' ? count : ticketIds.length };
  } catch (error) {
    console.error('[Support API] Error bulk updating tickets:', error);
    throw toApiError(error, 'Failed to update tickets');
  }
}

export async function fetchSupportActivityLogsApi(): Promise<SupportActivityLog[]> {
  if (isMockMode()) {
    return [
      { id: 'act-1', event: 'Ticket SUP-1048 assigned to Maya Chen', time: '10 mins ago', user: 'System' },
      { id: 'act-2', event: 'Ticket SUP-1044 marked Resolved', time: '2 hours ago', user: 'Maya Chen' },
      { id: 'act-3', event: 'New bug report BUG-4091 submitted', time: 'Today, 9:12 AM', user: 'Liam Carter' },
    ];
  }
  try {
    const res = await apiClient<ApiResponse<SupportActivityLog[]>>('/support/activity-logs');
    return unwrapList(res);
  } catch (error) {
    console.error('[Support API] Error fetching activity logs:', error);
    throw toApiError(error, 'Failed to fetch activity logs');
  }
}

// ----------------------------------------------------
// 2. FAQ CONTROL CENTER APIs
// ----------------------------------------------------

async function fetchFaqsReal(): Promise<{
  metrics: FaqSummaryMetrics;
  faqs: FaqItemRecord[];
}> {
  const res = await apiClient<{ metrics?: FaqSummaryMetrics; data?: FaqItemRecord[] }>('/support/faqs');
  const faqs = unwrapList<FaqItemRecord>(res);
  const metrics = (res as { metrics?: FaqSummaryMetrics }).metrics ?? {
    totalCount: faqs.length,
    publishedCount: faqs.filter((f) => f.status === 'Published').length,
    unpublishedCount: faqs.filter((f) => f.status !== 'Published' && f.status !== 'Draft').length,
    draftCount: faqs.filter((f) => f.status === 'Draft').length,
  };
  return { metrics, faqs };
}

export async function fetchFaqDataApi(): Promise<{
  metrics: FaqSummaryMetrics;
  faqs: FaqItemRecord[];
}> {
  if (isMockMode()) {
    return fetchFaqDataMock();
  }
  try {
    return await fetchFaqsReal();
  } catch (error) {
    console.error('[Support API] Error fetching FAQs:', error);
    throw toApiError(error, 'Failed to fetch FAQs');
  }
}

export async function createFaqApi(
  faq: Omit<FaqItemRecord, 'id' | 'createdDate' | 'updatedDate'>
): Promise<FaqItemRecord> {
  if (isMockMode()) {
    const created = await createFaqMock(faq);
    mockFaqItems.unshift(created);
    return created;
  }
  try {
    const res = await apiClient<ApiResponse<FaqItemRecord>>('/support/faqs', {
      method: 'POST',
      body: faq,
    });
    if (!res.data) {
      throw new ApiError('Create FAQ returned no data', 0, res);
    }
    return res.data;
  } catch (error) {
    console.error('[Support API] Error creating FAQ:', error);
    throw toApiError(error, 'Failed to create FAQ');
  }
}

export async function updateFaqApi(id: string, updates: Partial<FaqItemRecord>): Promise<FaqItemRecord> {
  if (isMockMode()) {
    const existing = mockFaqItems.find((f) => f.id === id);
    if (existing) {
      Object.assign(existing, updates, { updatedDate: new Date().toLocaleDateString('en-US') });
    }
    return existing || mockFaqItems[0];
  }
  try {
    const res = await apiClient<ApiResponse<FaqItemRecord>>(`/support/faqs/${id}`, {
      method: 'PUT',
      body: updates,
    });
    if (!res.data) {
      throw new ApiError('Update FAQ returned no data', 0, res);
    }
    return res.data;
  } catch (error) {
    console.error('[Support API] Error updating FAQ:', error);
    throw toApiError(error, 'Failed to update FAQ');
  }
}

export async function deleteFaqApi(id: string): Promise<void> {
  if (isMockMode()) {
    const idx = mockFaqItems.findIndex((f) => f.id === id);
    if (idx !== -1) mockFaqItems.splice(idx, 1);
    return;
  }
  try {
    await apiClient(`/support/faqs/${id}`, { method: 'DELETE' });
  } catch (error) {
    console.error('[Support API] Error deleting FAQ:', error);
    throw toApiError(error, 'Failed to delete FAQ');
  }
}

export async function bulkUpdateFaqStatusApi(faqIds: string[], status: FaqItemRecord['status']): Promise<void> {
  if (isMockMode()) {
    faqIds.forEach((id) => {
      const item = mockFaqItems.find((f) => f.id === id);
      if (item) item.status = status;
    });
    return;
  }
  try {
    await apiClient('/support/faqs/bulk-status', { method: 'PATCH', body: { faqIds, status } });
  } catch (error) {
    console.error('[Support API] Error bulk updating FAQ status:', error);
    throw toApiError(error, 'Failed to update FAQ statuses');
  }
}

export async function bulkDeleteFaqsApi(faqIds: string[]): Promise<void> {
  if (isMockMode()) {
    faqIds.forEach((id) => {
      const idx = mockFaqItems.findIndex((f) => f.id === id);
      if (idx !== -1) mockFaqItems.splice(idx, 1);
    });
    return;
  }
  try {
    await apiClient('/support/faqs/bulk-delete', { method: 'POST', body: { faqIds } });
  } catch (error) {
    console.error('[Support API] Error bulk deleting FAQs:', error);
    throw toApiError(error, 'Failed to delete FAQs');
  }
}

// ----------------------------------------------------
// 3. KNOWLEDGE BASE APIs
// ----------------------------------------------------

// Backend returns { metrics, data: [...] }; map rows into the UI's PublishedArticle shape.
function normalizeArticle(raw: AnyRecord, index: number): PublishedArticle {
  return {
    id: str(raw.id, `kb-${index}`),
    articleCode: str(raw.articleCode) || str(raw.code, `KB-${String(index + 1).padStart(4, '0')}`),
    title: str(raw.title, 'Untitled article'),
    content: optStr(raw.content),
    category: str(raw.category, 'General'),
    lastUpdated: str(raw.lastUpdated) || dateStr(raw.updatedAt, 'Just now'),
    status: raw.status === 'Draft' || raw.status === 'draft' ? 'Draft' : 'Published',
    viewsCount: num(raw.viewsCount, num(raw.views)),
    helpfulRating: num(raw.helpfulRating, num(raw.rating)),
    authorName: optStr(raw.authorName) ?? optStr((raw.author as AnyRecord | undefined)?.name),
  };
}

async function fetchKnowledgeBaseArticles(): Promise<PublishedArticle[]> {
  const res = await apiClient<{
    steps?: KnowledgeBaseFeatureStep[];
    articles?: PublishedArticle[];
    data?: AnyRecord[];
  }>('/support/knowledge-base');

  // Current documented contract: { metrics, data: [...] }.
  if (Array.isArray(res.data)) {
    return res.data.map(normalizeArticle);
  }
  // Legacy/alternate shape: { steps, articles }.
  if (Array.isArray(res.articles)) {
    return res.articles;
  }
  return [];
}

export async function fetchKnowledgeBaseDataApi(): Promise<{
  steps: KnowledgeBaseFeatureStep[];
  articles: PublishedArticle[];
}> {
  if (isMockMode()) {
    return fetchKbMock();
  }
  try {
    const articles = await fetchKnowledgeBaseArticles();
    // Feature steps are static onboarding copy, not backend data.
    return { steps: mockFeatureSteps, articles };
  } catch (error) {
    console.error('[Support API] Error fetching knowledge base:', error);
    throw toApiError(error, 'Failed to fetch knowledge base');
  }
}

export async function createKbArticleApi(
  title: string,
  category?: string,
  content?: string,
  status?: 'Published' | 'Draft'
): Promise<PublishedArticle> {
  if (isMockMode()) {
    const newArt = await createKbMock(title, category, content, status);
    mockPublishedArticles.unshift(newArt);
    return newArt;
  }
  try {
    const res = await apiClient<ApiResponse<Record<string, unknown>>>('/support/knowledge-base', {
      method: 'POST',
      body: { title, category, content, status },
    });
    return normalizeArticle((res.data ?? {}) as Record<string, unknown>, 0);
  } catch (error) {
    console.error('[Support API] Error creating KB article:', error);
    throw toApiError(error, 'Failed to create KB article');
  }
}

export async function submitKbFeedbackApi(id: string, helpful: boolean): Promise<{ helpfulRating: number }> {
  if (isMockMode()) {
    const art = mockPublishedArticles.find((a) => a.id === id);
    if (art) {
      if (helpful) art.helpfulRating = Math.min(100, art.helpfulRating + 1);
      else art.helpfulRating = Math.max(0, art.helpfulRating - 1);
    }
    return { helpfulRating: art ? art.helpfulRating : 95 };
  }
  try {
    const res = await apiClient<{
      updatedHelpfulRating?: number;
      data?: { helpfulRating?: number; updatedHelpfulRating?: number };
    }>(`/support/knowledge-base/${id}/feedback`, {
      method: 'POST',
      body: { helpful },
    });
    const rating = res.updatedHelpfulRating ?? res.data?.updatedHelpfulRating ?? res.data?.helpfulRating;
    if (typeof rating !== 'number') {
      throw new ApiError('Feedback response missing helpfulRating', 0, res);
    }
    return { helpfulRating: rating };
  } catch (error) {
    console.error('[Support API] Error submitting KB feedback:', error);
    throw toApiError(error, 'Failed to submit feedback');
  }
}

export async function deleteKbArticleApi(id: string): Promise<void> {
  if (isMockMode()) {
    const idx = mockPublishedArticles.findIndex((a) => a.id === id);
    if (idx !== -1) mockPublishedArticles.splice(idx, 1);
    return;
  }
  try {
    await apiClient(`/support/knowledge-base/${id}`, { method: 'DELETE' });
  } catch (error) {
    console.error('[Support API] Error deleting KB article:', error);
    throw toApiError(error, 'Failed to delete KB article');
  }
}

// ----------------------------------------------------
// 4. REPORTED BUGS TRIAGE QUEUE APIs
// ----------------------------------------------------

function normalizeBug(raw: AnyRecord, index: number): ReportedBugItem {
  const bug = {
    id: str(raw.id, `bug-${index}`),
    bugCode: str(raw.bugCode) || str(raw.code, `BUG-${String(index + 1).padStart(4, '0')}`),
    title: str(raw.title, 'Untitled bug report'),
    status: str(raw.status, 'Open'),
    reportedBy: str(raw.reportedBy) || str((raw.reporter as AnyRecord | undefined)?.name, 'Unknown'),
    internalNotes: Array.isArray(raw.internalNotes) ? raw.internalNotes : [],
  };
  return { ...(raw as object), ...bug } as unknown as ReportedBugItem;
}

export async function fetchReportedBugsApi(): Promise<ReportedBugItem[]> {
  if (isMockMode()) {
    return fetchBugsMock();
  }
  try {
    const res = await apiClient<ApiResponse<Record<string, unknown>[]>>('/support/bugs');
    return unwrapList<AnyRecord>(res).map(normalizeBug);
  } catch (error) {
    console.error('[Support API] Error fetching bugs:', error);
    throw toApiError(error, 'Failed to fetch reported bugs');
  }
}

export async function createBugApi(
  title: string,
  severity?: BugSeverity,
  description?: string
): Promise<ReportedBugItem> {
  if (isMockMode()) {
    const newBug = await createBugMock(title, severity, description);
    mockReportedBugs.unshift(newBug);
    return newBug;
  }
  try {
    const res = await apiClient<ApiResponse<AnyRecord>>('/support/bugs', {
      method: 'POST',
      body: { title, severity, description },
    });
    return normalizeBug((res.data ?? {}) as AnyRecord, 0);
  } catch (error) {
    console.error('[Support API] Error creating bug report:', error);
    throw toApiError(error, 'Failed to create bug report');
  }
}

export async function updateBugApi(id: string, updates: Partial<ReportedBugItem>): Promise<ReportedBugItem> {
  if (isMockMode()) {
    const bug = mockReportedBugs.find((b) => b.id === id);
    if (bug) {
      Object.assign(bug, updates);
    }
    return bug || mockReportedBugs[0];
  }
  try {
    const res = await apiClient<ApiResponse<AnyRecord>>(`/support/bugs/${id}`, {
      method: 'PATCH',
      body: updates,
    });
    return normalizeBug((res.data ?? {}) as AnyRecord, 0);
  } catch (error) {
    console.error('[Support API] Error updating bug:', error);
    throw toApiError(error, 'Failed to update bug report');
  }
}

export async function addBugNoteApi(id: string, text: string): Promise<BugInternalNote> {
  if (isMockMode()) {
    const bug = mockReportedBugs.find((b) => b.id === id);
    const newNote: BugInternalNote = {
      id: `note-${Date.now()}`,
      authorName: 'You (Developer)',
      createdAt: 'Just now',
      text,
    };
    if (bug) {
      if (!bug.internalNotes) bug.internalNotes = [];
      bug.internalNotes.push(newNote);
    }
    return newNote;
  }
  try {
    const res = await apiClient<ApiResponse<BugInternalNote>>(`/support/bugs/${id}/notes`, {
      method: 'POST',
      body: { text },
    });
    if (!res.data) {
      throw new ApiError('Add note returned no data', 0, res);
    }
    return res.data;
  } catch (error) {
    console.error('[Support API] Error adding bug note:', error);
    throw toApiError(error, 'Failed to add note');
  }
}

export async function deleteBugApi(id: string): Promise<void> {
  if (isMockMode()) {
    const idx = mockReportedBugs.findIndex((b) => b.id === id);
    if (idx !== -1) mockReportedBugs.splice(idx, 1);
    return;
  }
  try {
    await apiClient(`/support/bugs/${id}`, { method: 'DELETE' });
  } catch (error) {
    console.error('[Support API] Error deleting bug:', error);
    throw toApiError(error, 'Failed to delete bug report');
  }
}

// ----------------------------------------------------
// 5. CONTACT US MESSAGES & LEAD SCORING APIs
// ----------------------------------------------------

export async function fetchContactMessagesApi(): Promise<ContactMessage[]> {
  if (isMockMode()) {
    return fetchContactMock();
  }
  try {
    const res = await apiClient<ApiResponse<ContactMessage[]>>('/support/contact-submissions');
    return unwrapList(res);
  } catch (error) {
    console.error('[Support API] Error fetching contact messages:', error);
    throw toApiError(error, 'Failed to fetch contact messages');
  }
}

export async function updateContactScoreApi(
  id: string,
  score: number
): Promise<{ id: string; score: number; scoreCategory: ContactScoreCategory }> {
  let scoreCategory: ContactScoreCategory = 'Low Priority';
  if (score >= 80) scoreCategory = 'High Value';
  else if (score >= 50) scoreCategory = 'Medium Intent';

  if (isMockMode()) {
    const msg = mockContactMessages.find((m) => m.id === id);
    if (msg) {
      msg.score = score;
      msg.scoreCategory = scoreCategory;
    }
    return { id, score, scoreCategory };
  }
  try {
    const res = await apiClient<{ data: { id: string; score: number; scoreCategory: ContactScoreCategory } }>(
      `/support/contact-submissions/${id}/score`,
      { method: 'PATCH', body: { score } }
    );
    if (!res.data) {
      throw new ApiError('Score update returned no data', 0, res);
    }
    return res.data;
  } catch (error) {
    console.error('[Support API] Error updating contact score:', error);
    throw toApiError(error, 'Failed to update contact score');
  }
}

export async function replyContactMessageApi(id: string, replyText: string): Promise<void> {
  if (isMockMode()) {
    const msg = mockContactMessages.find((m) => m.id === id);
    if (msg) {
      msg.isNew = false;
    }
    return;
  }
  try {
    await apiClient(`/support/contact-submissions/${id}/reply`, {
      method: 'POST',
      body: { replyText },
    });
  } catch (error) {
    console.error('[Support API] Error replying to contact message:', error);
    throw toApiError(error, 'Failed to send reply');
  }
}

export async function convertContactToTicketApi(id: string): Promise<SupportTicket> {
  if (isMockMode()) {
    const msg = mockContactMessages.find((m) => m.id === id);
    const createdTicket = await createSupportTicketApi({
      title: msg ? msg.subject : 'Inquiry from Contact Us form',
      requesterName: msg ? msg.senderName : 'Contact Form User',
      requesterEmail: msg ? msg.senderEmail : 'user@company.com',
      category: 'General Inquiry',
      priority: msg && msg.score && msg.score >= 80 ? 'High' : 'Medium',
      description: msg ? msg.message : '',
    });
    if (msg) msg.isNew = false;
    return createdTicket;
  }

  let subject = 'Inquiry from Contact Us form';
  let senderName = 'Contact Form User';
  let senderEmail = '';
  let message = '';
  let score: number | undefined;
  try {
    const messages = await fetchContactMessagesApi();
    const msg = messages.find((m) => m.id === id);
    if (msg) {
      subject = msg.subject;
      senderName = msg.senderName;
      senderEmail = msg.senderEmail;
      message = msg.message;
      score = msg.score;
    }
  } catch {
    // Fall back to placeholder details if the lookup fails.
  }
  return createSupportTicketApi({
    title: subject,
    requesterName: senderName,
    requesterEmail: senderEmail,
    category: 'General Inquiry',
    priority: score && score >= 80 ? 'High' : 'Medium',
    description: message,
  });
}

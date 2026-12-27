export type PostStatus =
  | 'idea'
  | 'draft'
  | 'in-review'
  | 'changes-requested'
  | 'approved'
  | 'scheduled'
  | 'published'
  | 'archived';

export const POST_STATUSES: PostStatus[] = [
  'idea',
  'draft',
  'in-review',
  'changes-requested',
  'approved',
  'scheduled',
  'published',
  'archived',
];

export const PIPELINE_STATUSES: PostStatus[] = [
  'idea',
  'draft',
  'in-review',
  'approved',
  'scheduled',
  'published',
];

export type ContentType =
  | 'image'
  | 'carousel'
  | 'video'
  | 'reel'
  | 'short'
  | 'story'
  | 'text'
  | 'link'
  | 'poll'
  | 'live'
  | 'event'
  | 'announcement';

export const CONTENT_TYPES: ContentType[] = [
  'image',
  'carousel',
  'video',
  'reel',
  'short',
  'story',
  'text',
  'link',
  'poll',
  'live',
  'event',
  'announcement',
];

export type Priority = 'low' | 'normal' | 'high' | 'urgent';
export const PRIORITIES: Priority[] = ['low', 'normal', 'high', 'urgent'];

export interface BrandKit {
  brandName: string;
  logoDataUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontPreference: string;
  tone: string;
  description: string;
  website: string;
  socialLinks: Record<string, string>;
  hashtagPreferences: string[];
  guidelines: string;
}

export interface Workspace {
  id: string;
  name: string;
  timezone: string;
  weekStart: number;
  platformIds: string[];
  brand: BrandKit;
  pipeline: PostStatus[];
  createdAt: string;
  updatedAt: string;
}

export interface Calendar {
  id: string;
  workspaceId: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface RecurrenceRule {
  freq: 'daily' | 'weekly' | 'monthly';
  interval: number;
  weekdays?: number[];
  until?: string;
  count?: number;
}

export interface ChecklistItemState {
  label: string;
  done: boolean;
}

export interface EvergreenMeta {
  reuseCount: number;
  lastUsedAt?: string;
  minIntervalDays: number;
  maxReuse: number;
  excludedDates: string[];
}

export interface Post {
  id: string;
  workspaceId: string;
  calendarId: string;
  title: string;
  caption: string;
  description: string;
  platformCaptions: Record<string, string>;
  platformIds: string[];
  scheduledAt: string | null;
  timezone: string;
  status: PostStatus;
  contentType: ContentType;
  campaignId?: string;
  pillarId?: string;
  priority: Priority;
  tags: string[];
  assigneeLabel: string;
  internalNotes: string;
  mediaIds: string[];
  checklist: ChecklistItemState[];
  recurrence?: RecurrenceRule;
  recurrenceMasterId?: string;
  seriesId?: string;
  seriesSeq?: number;
  sourcePostId?: string;
  evergreen?: EvergreenMeta;
  utm?: UtmParams;
  createdAt: string;
  updatedAt: string;
}

export interface UtmParams {
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
}

export interface MediaItem {
  id: string;
  workspaceId: string;
  name: string;
  mimeType: string;
  size: number;
  blob: Blob;
  thumbnailBlob?: Blob;
  altText: string;
  width?: number;
  height?: number;
  createdAt: string;
}

export type CampaignStatus = 'planned' | 'active' | 'paused' | 'completed';

export interface Campaign {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  goal: string;
  startDate: string;
  endDate: string;
  status: CampaignStatus;
  color: string;
  budget?: number;
  budgetCurrency?: string;
  audienceNotes: string;
  utmDefaults: { source: string; medium: string; campaign: string };
  createdAt: string;
  updatedAt: string;
}

export interface Pillar {
  id: string;
  workspaceId: string;
  name: string;
  color: string;
  targetPercent: number;
  description: string;
}

export interface HashtagGroup {
  id: string;
  workspaceId: string;
  name: string;
  category: string;
  tags: string[];
}

export interface Template {
  id: string;
  workspaceId: string | null;
  name: string;
  category: string;
  caption: string;
  contentType: ContentType;
  placeholders: string[];
  notes: string;
}

export interface Idea {
  id: string;
  workspaceId: string;
  title: string;
  description: string;
  platformId?: string;
  pillarId?: string;
  format?: string;
  hook?: string;
  cta?: string;
  hashtags: string[];
  difficulty: 'easy' | 'medium' | 'advanced';
  libraryIdeaId?: string;
  createdAt: string;
}

export interface ChecklistTemplate {
  id: string;
  workspaceId: string;
  name: string;
  items: string[];
}

export type ApprovalCommentKind = 'comment' | 'approval' | 'change-request' | 'status-change';

export interface ApprovalComment {
  id: string;
  workspaceId: string;
  postId: string;
  authorLabel: string;
  body: string;
  kind: ApprovalCommentKind;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  workspaceId: string;
  entityType: string;
  entityId: string;
  action: string;
  detail: string;
  createdAt: string;
}

export interface PerformanceMetrics {
  reach?: number;
  impressions?: number;
  likes?: number;
  comments?: number;
  shares?: number;
  saves?: number;
  clicks?: number;
  followersGained?: number;
  videoViews?: number;
  conversions?: number;
  custom?: Record<string, number>;
}

export interface PerformanceEntry {
  id: string;
  workspaceId: string;
  postId: string;
  platformId: string;
  date: string;
  metrics: PerformanceMetrics;
  createdAt: string;
}

export interface Reminder {
  id: string;
  workspaceId: string;
  postId: string;
  offsetMinutes: number;
  firedAt?: string;
  snoozedUntil?: string;
  dismissed?: boolean;
  createdAt: string;
}

export interface NotificationSettings {
  workspaceId: string;
  enabled: boolean;
  offsetsMinutes: number[];
}

export interface PlatformConfig {
  workspaceId: string;
  platformId: string;
  customCharLimit?: number;
  notes?: string;
}

export interface FilterState {
  query: string;
  platformIds: string[];
  statuses: PostStatus[];
  campaignId?: string;
  pillarId?: string;
  contentTypes: ContentType[];
  priorities: Priority[];
  assignee?: string;
  hasAttachments?: boolean;
  missingAltText?: boolean;
  hasWarnings?: boolean;
  dateFrom?: string;
  dateTo?: string;
}

export const EMPTY_FILTER: FilterState = {
  query: '',
  platformIds: [],
  statuses: [],
  contentTypes: [],
  priorities: [],
};

export interface SavedFilter {
  id: string;
  workspaceId: string;
  name: string;
  filter: FilterState;
  createdAt: string;
}

export interface BestTimeSlot {
  id: string;
  workspaceId: string;
  platformId: string;
  weekday: number;
  hour: number;
  source: 'manual' | 'guidance' | 'computed';
}

export interface PostRevision {
  id: string;
  postId: string;
  workspaceId: string;
  snapshot: Post;
  label: string;
  createdAt: string;
}

export type RuleTrigger = 'status-changed' | 'post-created' | 'campaign-starting' | 'daily-check';

export interface AutomationRule {
  id: string;
  workspaceId: string;
  name: string;
  trigger: RuleTrigger;
  triggerStatus?: PostStatus;
  action: 'flag-missing-alt' | 'suggest-recycle' | 'gap-alert' | 'mark-ready' | 'remind-approval';
  enabled: boolean;
  suggestionOnly: boolean;
  createdAt: string;
}

export interface RuleRun {
  id: string;
  ruleId: string;
  workspaceId: string;
  ranAt: string;
  outcome: 'ok' | 'error';
  detail: string;
}

export interface Series {
  id: string;
  workspaceId: string;
  name: string;
  frequency: 'weekly' | 'biweekly' | 'monthly';
  weekday?: number;
  platformId?: string;
  templateId?: string;
  color: string;
  createdAt: string;
}

export interface LocalProfile {
  id: string;
  displayName: string;
  createdAt: string;
}

export interface BackupFile {
  app: 'socialcalendar';
  schemaVersion: number;
  exportedAt: string;
  workspaceId?: string;
  data: Record<string, unknown[]>;
}

export const uid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const nowIso = (): string => new Date().toISOString();

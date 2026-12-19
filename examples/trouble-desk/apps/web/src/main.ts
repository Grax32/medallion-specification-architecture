import { bootstrapApplication } from '@angular/platform-browser';
import {
  Component,
  signal,
  computed,
  OnInit,
  Directive,
  ElementRef,
  HostListener,
  AfterViewInit,
  OnDestroy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { reportInterval } from './report-interval';
import type {
  AttachmentView,
  Directory,
  Profile,
  TicketView,
  TimelineEntry,
  Policy,
} from '@desk/contracts';
interface Page<T> {
  items: T[];
  nextCursor: string | null;
}
interface Notice {
  id: string;
  ticketId: string;
  kind: string;
  createdAt: string;
  readAt: string | null;
}
interface AdminState {
  teams: { id: string; name: string; active: boolean; intake: boolean }[];
  categories: { id: string; name: string; active: boolean }[];
  users: {
    id: string;
    name: string;
    email: string;
    active: boolean;
    admin: boolean;
  }[];
  memberships: { id: string; teamId: string; userId: string; role: string }[];
  policy: { policy: Policy };
  audit: { id: string; kind: string; createdAt: string }[];
}
interface Stats {
  count: number;
  medianSeconds: number | null;
  p90Seconds: number | null;
}
interface Compliance {
  met: number;
  breached: number;
  pending: number;
  rate: number | null;
}
interface Report {
  created: number;
  backlog: number;
  awaitingClosure: number;
  response: Stats;
  resolution: { initial: Stats; reopened: Stats };
  compliance: { response: Compliance; resolution: Compliance };
  reopeningRate: number | null;
  awaitingResponse: number;
  noStaffResponse: number;
  snapshotAt: string;
  teamAttribution: string;
  outcomes: Record<string, number>;
}
@Directive({ selector: '[deskDialog]', standalone: true })
class DialogFocus implements AfterViewInit, OnDestroy {
  private element = inject<ElementRef<HTMLElement>>(ElementRef);
  private previous = document.activeElement as HTMLElement | null;
  private controls() {
    return Array.from(
      this.element.nativeElement.querySelectorAll<HTMLElement>(
        'button:not([disabled]),input,select,textarea,a[href]',
      ),
    );
  }
  ngAfterViewInit() {
    this.controls()[0]?.focus();
  }
  @HostListener('keydown', ['$event']) trap(event: KeyboardEvent) {
    if (event.key !== 'Tab') return;
    const controls = this.controls();
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }
  ngOnDestroy() {
    this.previous?.focus();
  }
}
@Component({
  selector: 'desk-app',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogFocus],
  templateUrl: './app.html',
})
export class App implements OnInit {
  authMode = signal('unavailable');
  me = signal<Profile | null>(null);
  loading = signal(true);
  busy = signal(false);
  error = signal('');
  success = signal('');
  view = signal('mine');
  directory = signal<Directory>({ teams: [], users: [], categories: [] });
  tickets = signal<TicketView[]>([]);
  selected = signal<TicketView | null>(null);
  timeline = signal<TimelineEntry[]>([]);
  attachments = signal<AttachmentView[]>([]);
  notices = signal<Notice[]>([]);
  admin = signal<AdminState | null>(null);
  report = signal<Report | null>(null);
  unread = computed(() => this.notices().filter((n) => !n.readAt).length);
  canSupport = computed(() => !!this.me()?.memberships.length);
  canReport = computed(
    () => !!this.me()?.memberships.some((m) => m.role === 'lead'),
  );
  email = 'requester@demo.local';
  password = 'local-development-only';
  search = '';
  status = '';
  priority = '';
  teamFilter = '';
  ownerFilter = '';
  categoryFilter = '';
  ageHours = '';
  nextCursor: string | null = null;
  timelineCursor: string | null = null;
  showCreate = false;
  subject = '';
  description = '';
  categoryId = '';
  newPriority = 'Normal';
  comment = '';
  visibility = 'public';
  resolution = '';
  resolutionCode = 'Fixed';
  duplicateId = '';
  reason = '';
  assignmentTeam = '';
  assignmentOwner = '';
  editPriority = '';
  editCategory = '';
  editReason = '';
  uploadVisibility = 'public';
  adminName = '';
  adminCategory = '';
  memberTeam = '';
  memberUser = '';
  memberRole = 'agent';
  newUserName = '';
  newUserEmail = '';
  newUserPassword = '';
  newUserSubject = '';
  policy: Policy | null = null;
  reportStart = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  reportEnd = new Date().toISOString().slice(0, 10);
  reportTeam = '';
  excludeNonWork = false;
  readonly priorities = ['Critical', 'High', 'Normal', 'Low'] as const;
  readonly statuses = ['New', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
  readonly codes = [
    'Fixed',
    'Fulfilled',
    'Duplicate',
    'Cancelled',
    'No Action Required',
  ];
  private retryKeys = new Map<string, string>();
  async ngOnInit() {
    try {
      this.authMode.set((await this.api<{ mode: string }>('auth/config')).mode);
      this.me.set(await this.api<Profile>('auth/me'));
      await this.load();
      const id = location.hash.slice(1);
      if (id) await this.open(id);
    } catch (e) {
      if (this.me()) this.showError(e);
    } finally {
      this.loading.set(false);
    }
  }
  async api<T>(
    path: string,
    method = 'GET',
    body?: unknown,
    version?: number,
  ): Promise<T> {
    const headers: Record<string, string> = {};
    if (this.me()) headers['X-CSRF-Token'] = this.me()!.csrf;
    const multipart = body instanceof FormData;
    if (body && !multipart) headers['Content-Type'] = 'application/json';
    const fingerprint = `${method}/${path}/${multipart ? 'upload' : JSON.stringify(body)}`;
    if (method !== 'GET') {
      let key = this.retryKeys.get(fingerprint);
      if (!key) {
        key = crypto.randomUUID();
        this.retryKeys.set(fingerprint, key);
      }
      headers['Idempotency-Key'] = key;
    }
    if (version !== undefined) headers['If-Match'] = `"${version}"`;
    const response = await fetch(`/api/v1/${path}`, {
      method,
      headers,
      credentials: 'same-origin',
      body: body ? (multipart ? body : JSON.stringify(body)) : undefined,
    });
    const result = await response.json();
    if (!response.ok) {
      if (response.status === 401 && this.me()) this.me.set(null);
      if (response.status === 412) this.retryKeys.delete(fingerprint);
      throw new Error(result.message ?? 'The request failed.');
    }
    if (method !== 'GET') this.retryKeys.delete(fingerprint);
    return result;
  }
  showError(e: unknown) {
    this.error.set(e instanceof Error ? e.message : 'The request failed.');
  }
  async act(work: () => Promise<void>) {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.success.set('');
    try {
      await work();
    } catch (e) {
      this.showError(e);
    } finally {
      this.busy.set(false);
    }
  }
  login() {
    return this.act(async () => {
      await this.api('auth/login', 'POST', {
        email: this.email,
        password: this.password,
      });
      this.me.set(await this.api<Profile>('auth/me'));
      await this.load();
    });
  }
  logout() {
    return this.act(async () => {
      await this.api('auth/logout', 'POST');
      this.me.set(null);
      this.selected.set(null);
      this.tickets.set([]);
      this.comment = '';
      this.resolution = '';
      this.reason = '';
      location.hash = '';
    });
  }
  async load() {
    this.directory.set(await this.api<Directory>('directory'));
    this.categoryId ||= this.directory().categories[0]?.id ?? '';
    this.notices.set(await this.api<Notice[]>('notifications'));
    await this.loadTickets();
  }
  async navigate(view: string) {
    return this.act(async () => {
      this.view.set(view);
      this.selected.set(null);
      location.hash = '';
      if (view === 'admin') {
        const state = await this.api<AdminState>('admin');
        this.admin.set(state);
        this.policy = structuredClone(state.policy.policy);
      } else if (view === 'reports') await this.loadReport();
      else if (view === 'notifications')
        this.notices.set(await this.api<Notice[]>('notifications'));
      else await this.loadTickets();
    });
  }
  async loadTickets(more = false) {
    const q = new URLSearchParams();
    if (this.view() === 'mine') q.set('mine', 'true');
    if (this.search) q.set('q', this.search);
    if (this.status) q.set('status', this.status);
    else if (this.view() === 'queue') q.set('active', 'true');
    if (this.priority) q.set('priority', this.priority);
    if (this.teamFilter) q.set('teamId', this.teamFilter);
    if (this.ownerFilter) q.set('ownerId', this.ownerFilter);
    if (this.categoryFilter) q.set('categoryId', this.categoryFilter);
    if (this.ageHours) q.set('ageHours', this.ageHours);
    if (more && this.nextCursor) q.set('cursor', this.nextCursor);
    const result = await this.api<Page<TicketView>>(`tickets?${q}`);
    this.tickets.set(
      more ? [...this.tickets(), ...result.items] : result.items,
    );
    this.nextCursor = result.nextCursor;
  }
  refresh() {
    return this.act(async () => {
      if (this.selected()) await this.open(this.selected()!.id);
      else await this.loadTickets();
    });
  }
  filter() {
    return this.act(() => this.loadTickets());
  }
  more() {
    return this.act(() => this.loadTickets(true));
  }
  async open(id: string) {
    const ticket = await this.api<TicketView>(`tickets/${id}`);
    const page = await this.api<Page<TimelineEntry>>(`tickets/${id}/timeline`);
    this.selected.set(ticket);
    this.timeline.set(page.items);
    this.timelineCursor = page.nextCursor;
    this.attachments.set(
      await this.api<AttachmentView[]>(`tickets/${id}/attachments`),
    );
    this.assignmentTeam = ticket.teamId;
    this.assignmentOwner = ticket.ownerId ?? '';
    this.editPriority = ticket.priority;
    this.editCategory = ticket.categoryId;
    location.hash = id;
  }
  choose(id: string) {
    return this.act(async () => {
      this.comment = '';
      this.resolution = '';
      this.reason = '';
      this.visibility = 'public';
      this.uploadVisibility = 'public';
      await this.open(id);
    });
  }
  async moreTimeline() {
    return this.act(async () => {
      const page = await this.api<Page<TimelineEntry>>(
        `tickets/${this.selected()!.id}/timeline?cursor=${this.timelineCursor}`,
      );
      this.timeline.update((v) => [...v, ...page.items]);
      this.timelineCursor = page.nextCursor;
    });
  }
  back() {
    this.selected.set(null);
    location.hash = '';
    void this.act(() => this.loadTickets());
  }
  closeCreate() {
    if (!this.busy()) this.showCreate = false;
  }
  create() {
    return this.act(async () => {
      const t = await this.api<TicketView>('tickets', 'POST', {
        subject: this.subject,
        description: this.description,
        categoryId: this.categoryId,
        priority: this.newPriority,
      });
      this.showCreate = false;
      this.subject = '';
      this.description = '';
      await this.open(t.id);
      this.success.set('Ticket submitted.');
    });
  }
  has(action: string) {
    return !!this.selected()?.actions.includes(action);
  }
  async mutate(path: string, body: unknown, method = 'POST') {
    const t = this.selected()!;
    await this.api(`tickets/${t.id}${path}`, method, body, t.version);
    await this.open(t.id);
  }
  addComment() {
    return this.act(async () => {
      await this.mutate('/comments', {
        body: this.comment,
        visibility: this.visibility,
      });
      this.comment = '';
    });
  }
  claim() {
    return this.act(() =>
      this.mutate('/assignment', {
        teamId: this.selected()!.teamId,
        ownerId: this.me()!.id,
        reason: 'Claimed for investigation.',
      }),
    );
  }
  assign() {
    return this.act(() =>
      this.mutate('/assignment', {
        teamId: this.assignmentTeam,
        ownerId: this.assignmentOwner || null,
        reason: this.reason,
      }),
    );
  }
  transition(action: string) {
    return this.act(async () => {
      const b: Record<string, string> = { action };
      if (action === 'resolve') {
        b['summary'] = this.resolution;
        b['resolutionCode'] = this.resolutionCode;
        if (this.resolutionCode === 'Duplicate')
          b['duplicateId'] = this.duplicateId;
      }
      if (['close', 'reopen'].includes(action)) b['reason'] = this.reason;
      await this.mutate('/transitions', b);
      this.resolution = '';
      this.reason = '';
    });
  }
  edit() {
    return this.act(() =>
      this.mutate(
        '',
        {
          priority: this.editPriority,
          categoryId: this.editCategory,
          reason: this.editReason,
        },
        'PATCH',
      ),
    );
  }
  upload(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    return this.act(async () => {
      const t = this.selected()!;
      const form = new FormData();
      form.append('file', file);
      form.append('visibility', this.uploadVisibility);
      await this.api(`tickets/${t.id}/uploads`, 'POST', form, t.version);
      input.value = '';
      await this.open(t.id);
      this.success.set('Uploaded. The file will be available after scanning.');
    });
  }
  name(id: string | null) {
    return (
      this.directory().users.find((u) => u.id === id)?.name ??
      (id ? 'Assigned support agent' : 'Unassigned')
    );
  }
  teamName(id: string) {
    return this.directory().teams.find((t) => t.id === id)?.name ?? 'Support';
  }
  categoryName(id: string) {
    return (
      this.directory().categories.find((c) => c.id === id)?.name ??
      'Archived category'
    );
  }
  owners() {
    return this.directory().users.filter((u) =>
      u.teamIds.includes(this.assignmentTeam),
    );
  }
  adminUser(id: string) {
    return this.admin()?.users.find((u) => u.id === id)?.name ?? id;
  }
  notify(n: Notice) {
    return this.act(async () => {
      await this.api(`notifications/${n.id}/read`, 'POST');
      this.notices.update((ns) =>
        ns.map((x) =>
          x.id === n.id ? { ...x, readAt: new Date().toISOString() } : x,
        ),
      );
      await this.open(n.ticketId);
    });
  }
  async loadReport() {
    const q = new URLSearchParams({
      ...reportInterval(this.reportStart, this.reportEnd),
      excludeNonWork: String(this.excludeNonWork),
    });
    if (this.reportTeam) q.set('teamId', this.reportTeam);
    this.report.set(await this.api<Report>('reports/tickets?' + q));
  }
  runReport() {
    return this.act(() => this.loadReport());
  }
  command(body: unknown) {
    return this.act(async () => {
      await this.api('admin/commands', 'POST', body);
      const state = await this.api<AdminState>('admin');
      this.admin.set(state);
      this.policy = structuredClone(state.policy.policy);
      this.directory.set(await this.api<Directory>('directory'));
      this.success.set('Configuration saved.');
    });
  }
  addTeam() {
    return this.command({ type: 'team', name: this.adminName });
  }
  addCategory() {
    return this.command({ type: 'category', name: this.adminCategory });
  }
  saveMember() {
    return this.command({
      type: 'membership',
      teamId: this.memberTeam,
      userId: this.memberUser,
      role: this.memberRole,
    });
  }
  addUser() {
    return this.command(
      this.authMode() === 'oidc'
        ? {
            type: 'identity',
            name: this.newUserName,
            email: this.newUserEmail,
            subject: this.newUserSubject,
          }
        : {
            type: 'user',
            name: this.newUserName,
            email: this.newUserEmail,
            password: this.newUserPassword,
          },
    ).then(() => {
      this.newUserPassword = '';
    });
  }
  active(entity: string, id: string, active: boolean) {
    return this.command({ type: 'active', entity, id, active });
  }
  toggleAdmin(id: string, admin: boolean) {
    return this.command({ type: 'admin', userId: id, admin });
  }
  intake(teamId: string) {
    return this.command({ type: 'intake', teamId });
  }
  savePolicy() {
    return this.command({ type: 'policy', policy: this.policy });
  }
  hours(seconds: number | null) {
    return seconds === null ? '—' : (seconds / 3600).toFixed(1) + ' h';
  }
  percent(value: number | null) {
    return value === null
      ? 'No completed targets'
      : Math.round(value * 100) + '%';
  }
}
bootstrapApplication(App).catch(console.error);

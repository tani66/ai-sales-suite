import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Project } from '../../core/services/api.service';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div data-testid="projects-page">
      <header class="mb-8">
        <p class="text-slate-400 text-sm">Delivery</p>
        <h1 class="font-display text-4xl sm:text-5xl font-semibold tracking-tight">Project Management</h1>
        <p class="text-slate-400 mt-2">Auto-created when leads land in <strong>Won</strong>. Track tasks, schedule meetings, monitor deadlines.</p>
      </header>

      <div *ngIf="!projects().length" class="glass rounded-2xl p-10 text-center text-slate-400" data-testid="projects-empty">
        No projects yet. Move a lead to <strong>Won</strong> in the Pipeline to auto-create one.
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <article *ngFor="let p of projects()" class="glass rounded-2xl p-6"
                 [attr.data-testid]="'project-card-' + p.id">
          <header class="flex items-start justify-between gap-3 mb-4">
            <div>
              <h3 class="font-display text-xl font-semibold">{{ p.name }}</h3>
              <p class="text-xs text-slate-400 mt-0.5">Client: {{ p.client }} · Budget: \${{ (p.budget || 0).toLocaleString() }}</p>
            </div>
            <span class="text-xs px-2 py-1 rounded-full"
                  [ngClass]="{
                    'bg-sky-500/15 text-sky-300 border border-sky-500/30':       p.status === 'PLANNING',
                    'bg-amber-400/15 text-amber-300 border border-amber-400/30': p.status === 'IN_PROGRESS',
                    'bg-purple-500/15 text-purple-300 border border-purple-500/30': p.status === 'REVIEW',
                    'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30': p.status === 'COMPLETED'
                  }">{{ p.status }}</span>
          </header>

          <!-- Progress -->
          <div class="mb-5">
            <div class="flex items-center justify-between mb-2 text-xs text-slate-400">
              <span>Deadline progress</span>
              <span class="tabular-nums">{{ p.progress }}% · {{ daysLeft(p) }}</span>
            </div>
            <div class="h-3 rounded-full bg-white/5 overflow-hidden">
              <div class="h-full bg-gradient-to-r from-brand-500 to-brand-300 transition-all"
                   [style.width.%]="p.progress"
                   [attr.data-testid]="'project-progress-' + p.id"></div>
            </div>
          </div>

          <!-- Tasks -->
          <div class="mb-5">
            <div class="flex items-center justify-between mb-2">
              <h4 class="text-sm font-semibold">Tasks ({{ p.tasks.length }})</h4>
            </div>
            <ul class="space-y-2">
              <li *ngFor="let t of p.tasks" class="flex items-center gap-3 group">
                <input type="checkbox" [checked]="t.done" (change)="toggleTask(p, t.id)"
                       class="w-4 h-4 rounded border-white/20 bg-ink-900 text-brand-500 focus:ring-brand-500"
                       [attr.data-testid]="'task-toggle-' + t.id" />
                <span class="text-sm flex-1" [class.line-through]="t.done" [class.text-slate-500]="t.done">{{ t.title }}</span>
                <button (click)="deleteTask(p, t.id)" class="text-xs text-slate-500 opacity-0 group-hover:opacity-100 hover:text-red-400">remove</button>
              </li>
            </ul>
            <div class="flex gap-2 mt-3">
              <input class="input flex-1" placeholder="New task…" [(ngModel)]="newTask[p.id]"
                     (keyup.enter)="addTask(p)"
                     [attr.data-testid]="'new-task-input-' + p.id" />
              <button class="btn-ghost" (click)="addTask(p)" [attr.data-testid]="'add-task-btn-' + p.id">Add</button>
            </div>
          </div>

          <!-- Meetings -->
          <div>
            <h4 class="text-sm font-semibold mb-2">Meetings ({{ p.meetings.length }})</h4>
            <ul class="space-y-2 mb-3">
              <li *ngFor="let m of p.meetings" class="flex items-center justify-between gap-3 bg-ink-900/50 border border-white/5 rounded-xl px-3 py-2">
                <div>
                  <div class="text-sm font-medium">{{ m.title }}</div>
                  <div class="text-xs text-slate-400">{{ m.date }} · {{ m.time }}</div>
                </div>
                <button (click)="deleteMeeting(p, m.id)" class="text-xs text-slate-500 hover:text-red-400">remove</button>
              </li>
            </ul>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input class="input sm:col-span-1" placeholder="Title" [(ngModel)]="newMeeting[p.id].title"
                     [attr.data-testid]="'new-meeting-title-' + p.id" />
              <input type="date" class="input" [(ngModel)]="newMeeting[p.id].date"
                     [attr.data-testid]="'new-meeting-date-' + p.id" />
              <input type="time" class="input" [(ngModel)]="newMeeting[p.id].time"
                     [attr.data-testid]="'new-meeting-time-' + p.id" />
            </div>
            <button class="btn-ghost w-full mt-2" (click)="addMeeting(p)" [attr.data-testid]="'add-meeting-btn-' + p.id">Schedule meeting</button>
          </div>
        </article>
      </div>
    </div>
  `
})
export class ProjectsComponent implements OnInit {
  private api = inject(ApiService);
  projects = signal<Project[]>([]);
  newTask: Record<string, string> = {};
  newMeeting: Record<string, { title: string; date: string; time: string }> = {};

  ngOnInit() { this.load(); }

  load() {
    this.api.listProjects().subscribe(list => {
      this.projects.set(list);
      list.forEach(p => {
        this.newTask[p.id] = '';
        this.newMeeting[p.id] = { title: '', date: '', time: '10:00' };
      });
    });
  }

  daysLeft(p: Project): string {
    if (!p.deadline) return '';
    const left = Math.ceil((new Date(p.deadline).getTime() - Date.now()) / 86400000);
    if (left < 0) return `${Math.abs(left)} days overdue`;
    return `${left} days left`;
  }

  addTask(p: Project) {
    const title = (this.newTask[p.id] || '').trim();
    if (!title) return;
    this.api.addTask(p.id, title).subscribe(updated => {
      this.replace(updated); this.newTask[p.id] = '';
    });
  }
  toggleTask(p: Project, taskId: string) {
    this.api.toggleTask(p.id, taskId).subscribe(updated => this.replace(updated));
  }
  deleteTask(p: Project, taskId: string) {
    this.api.deleteTask(p.id, taskId).subscribe(updated => this.replace(updated));
  }
  addMeeting(p: Project) {
    const m = this.newMeeting[p.id];
    if (!m?.title || !m.date) return;
    this.api.addMeeting(p.id, m).subscribe(updated => {
      this.replace(updated);
      this.newMeeting[p.id] = { title: '', date: '', time: '10:00' };
    });
  }
  deleteMeeting(p: Project, meetingId: string) {
    this.api.deleteMeeting(p.id, meetingId).subscribe(updated => this.replace(updated));
  }
  private replace(updated: Project) {
    this.projects.update(list => list.map(p => p.id === updated.id ? updated : p));
  }
}

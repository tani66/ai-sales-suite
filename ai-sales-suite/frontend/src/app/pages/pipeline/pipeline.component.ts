import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { ApiService, Lead } from '../../core/services/api.service';
import { Router } from '@angular/router';

type Stage = 'NEW' | 'CONTACTED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON';

@Component({
  selector: 'app-pipeline',
  standalone: true,
  imports: [CommonModule, DragDropModule],
  template: `
    <div data-testid="pipeline-page">
      <header class="mb-8 flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p class="text-slate-400 text-sm">Sales Engine</p>
          <h1 class="font-display text-4xl sm:text-5xl font-semibold tracking-tight">Deal Pipeline</h1>
          <p class="text-slate-400 mt-2">Drag cards across the 5-column Kanban. Moving to <strong>Won</strong> automatically creates a project.</p>
        </div>
        <div class="flex gap-2">
          <span class="badge-hot px-3 py-1 rounded-full text-xs">🔥 HOT &gt; 80</span>
          <span class="badge-warm px-3 py-1 rounded-full text-xs">⚡ WARM 50-80</span>
          <span class="badge-cold px-3 py-1 rounded-full text-xs">❄️ COLD &lt; 50</span>
        </div>
      </header>

      <div *ngIf="lastWonNotice" class="glass rounded-2xl p-4 mb-6 border-emerald-500/30 text-emerald-300 text-sm" data-testid="pipeline-won-notice">
        ✅ {{ lastWonNotice }} — a project has been auto-created.
        <a (click)="goProjects()" class="underline cursor-pointer ml-2">View Projects →</a>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 cdk-drop-list-group" data-testid="pipeline-board">
        <section *ngFor="let stage of stages"
                 class="glass rounded-2xl p-4 min-h-[420px] flex flex-col gap-3">
          <header class="flex items-center justify-between mb-1">
            <h3 class="font-display font-semibold">{{ stageLabel[stage] }}</h3>
            <span class="text-xs text-slate-400">{{ columns[stage].length }}</span>
          </header>

          <div class="kanban-list flex-1 space-y-3"
               cdkDropList
               [id]="stage"
               [cdkDropListData]="columns[stage]"
               [cdkDropListConnectedTo]="stages"
               (cdkDropListDropped)="drop($event)"
               [attr.data-testid]="'col-' + stage">
            <article *ngFor="let lead of columns[stage]"
                     cdkDrag
                     [cdkDragData]="lead"
                     class="kanban-card"
                     [attr.data-testid]="'lead-card-' + lead.id">
              <header class="flex items-start justify-between gap-2 mb-2">
                <h4 class="font-semibold leading-tight">{{ lead.company_name }}</h4>
                <span class="text-xs px-2 py-0.5 rounded-full shrink-0"
                      [ngClass]="{ 'badge-hot': lead.category==='HOT', 'badge-warm': lead.category==='WARM', 'badge-cold': lead.category==='COLD' }">
                  {{ catEmoji(lead.category) }} {{ lead.category }}
                </span>
              </header>
              <div class="text-xs text-slate-400 mb-3">{{ lead.niche }} · {{ lead.location }}</div>

              <div class="flex items-center justify-between text-sm">
                <div>
                  <div class="text-slate-500 text-xs">Budget</div>
                  <div class="tabular-nums">\${{ (lead.estimated_budget || 0).toLocaleString() }}</div>
                </div>
                <div class="text-right">
                  <div class="text-slate-500 text-xs">Score</div>
                  <div class="tabular-nums font-semibold">{{ lead.score }}</div>
                </div>
              </div>

              <div class="flex flex-wrap gap-1 mt-3">
                <span *ngFor="let r of (lead.requirements || []).slice(0,3)"
                      class="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10">{{ r }}</span>
              </div>
            </article>

            <div *ngIf="!columns[stage].length" class="text-xs text-slate-500 text-center py-8">No leads</div>
          </div>
        </section>
      </div>
    </div>
  `
})
export class PipelineComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);

  stages: Stage[] = ['NEW', 'CONTACTED', 'PROPOSAL', 'NEGOTIATION', 'WON'];
  stageLabel: Record<Stage, string> = {
    NEW: 'New', CONTACTED: 'Contacted', PROPOSAL: 'Proposal', NEGOTIATION: 'Negotiation', WON: 'Won'
  };
  columns: Record<Stage, Lead[]> = { NEW: [], CONTACTED: [], PROPOSAL: [], NEGOTIATION: [], WON: [] };
  lastWonNotice = '';

  ngOnInit() { this.loadAll(); }

  loadAll() {
    this.api.listLeads().subscribe(leads => {
      this.stages.forEach(s => this.columns[s] = []);
      leads.forEach(l => this.columns[l.stage].push(l));
    });
  }

  catEmoji(c: 'HOT'|'WARM'|'COLD') { return c === 'HOT' ? '🔥' : c === 'WARM' ? '⚡' : '❄️'; }

  drop(event: CdkDragDrop<Lead[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }
    const lead = event.previousContainer.data[event.previousIndex];
    const newStage = event.container.id as Stage;

    transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);

    this.api.updateLead(lead.id, { stage: newStage }).subscribe(({ lead: updated, project }) => {
      // refresh card in place
      const idx = this.columns[newStage].findIndex(x => x.id === updated.id);
      if (idx >= 0) this.columns[newStage][idx] = updated;
      if (project) {
        this.lastWonNotice = `${updated.company_name} moved to Won`;
        setTimeout(() => this.lastWonNotice = '', 8000);
      }
    });
  }

  goProjects() { this.router.navigate(['/projects']); }
}

import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, DashboardStats } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div data-testid="dashboard-page">
      <header class="mb-8">
        <p class="text-slate-400 text-sm">Welcome back, {{ auth.user()?.name }}</p>
        <h1 class="font-display text-4xl sm:text-5xl font-semibold tracking-tight">Admin Dashboard</h1>
      </header>

      <ng-container *ngIf="stats() as s; else loading">
        <!-- Stat cards -->
        <section class="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          <div class="glass rounded-2xl p-6" data-testid="stat-revenue">
            <div class="text-slate-400 text-sm">Total Revenue</div>
            <div class="font-display text-3xl font-semibold mt-2">\${{ s.totals.total_revenue.toLocaleString() }}</div>
            <div class="text-xs text-emerald-400 mt-3">+ Real-time from won deals</div>
          </div>
          <div class="glass rounded-2xl p-6" data-testid="stat-projects">
            <div class="text-slate-400 text-sm">Active Projects</div>
            <div class="font-display text-3xl font-semibold mt-2">{{ s.totals.active_projects }}</div>
            <div class="text-xs text-brand-300 mt-3">In planning, in-progress or review</div>
          </div>
          <div class="glass rounded-2xl p-6" data-testid="stat-conversion">
            <div class="text-slate-400 text-sm">Lead Conversion Rate</div>
            <div class="font-display text-3xl font-semibold mt-2">{{ s.totals.conversion_rate }}%</div>
            <div class="text-xs text-amber-300 mt-3">{{ s.totals.total_leads }} leads tracked</div>
          </div>
        </section>

        <!-- Distribution + Pipeline -->
        <section class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div class="glass rounded-2xl p-6" data-testid="dist-chart">
            <h3 class="font-display text-lg font-semibold">Lead Distribution</h3>
            <p class="text-xs text-slate-400 mb-6">Hot vs Warm vs Cold</p>

            <div class="flex items-center gap-8">
              <!-- Donut SVG -->
              <svg viewBox="0 0 36 36" class="w-40 h-40 -rotate-90">
                <circle cx="18" cy="18" r="15.9155" fill="transparent" stroke="rgba(255,255,255,0.05)" stroke-width="3.5"></circle>
                <circle cx="18" cy="18" r="15.9155" fill="transparent" stroke="#EF4444" stroke-width="3.5"
                        [attr.stroke-dasharray]="hotPct() + ' ' + (100 - hotPct())" stroke-dashoffset="0"></circle>
                <circle cx="18" cy="18" r="15.9155" fill="transparent" stroke="#F5B301" stroke-width="3.5"
                        [attr.stroke-dasharray]="warmPct() + ' ' + (100 - warmPct())"
                        [attr.stroke-dashoffset]="-hotPct()"></circle>
                <circle cx="18" cy="18" r="15.9155" fill="transparent" stroke="#38BDF8" stroke-width="3.5"
                        [attr.stroke-dasharray]="coldPct() + ' ' + (100 - coldPct())"
                        [attr.stroke-dashoffset]="-(hotPct() + warmPct())"></circle>
              </svg>

              <ul class="space-y-3 text-sm">
                <li class="flex items-center gap-3"><span class="w-3 h-3 rounded-full bg-red-500"></span>HOT  <span class="text-slate-400">{{ s.lead_distribution.HOT }}</span></li>
                <li class="flex items-center gap-3"><span class="w-3 h-3 rounded-full bg-amber-400"></span>WARM <span class="text-slate-400">{{ s.lead_distribution.WARM }}</span></li>
                <li class="flex items-center gap-3"><span class="w-3 h-3 rounded-full bg-sky-400"></span>COLD <span class="text-slate-400">{{ s.lead_distribution.COLD }}</span></li>
              </ul>
            </div>
          </div>

          <div class="glass rounded-2xl p-6" data-testid="pipeline-chart">
            <h3 class="font-display text-lg font-semibold">Pipeline by Stage</h3>
            <p class="text-xs text-slate-400 mb-6">Lead count per Kanban column</p>

            <div class="space-y-3">
              <div *ngFor="let row of s.pipeline_by_stage" class="flex items-center gap-4">
                <span class="w-28 text-sm text-slate-300">{{ row.stage }}</span>
                <div class="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-brand-500 to-brand-300"
                       [style.width.%]="barPct(row.count)"></div>
                </div>
                <span class="w-10 text-right text-sm tabular-nums">{{ row.count }}</span>
              </div>
            </div>
          </div>
        </section>
      </ng-container>

      <ng-template #loading>
        <div class="text-slate-400" data-testid="dashboard-loading">Loading dashboard…</div>
      </ng-template>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  auth = inject(AuthService);
  stats = signal<DashboardStats | null>(null);

  ngOnInit() { this.api.stats().subscribe(s => this.stats.set(s)); }

  total(): number {
    const s = this.stats();
    if (!s) return 0;
    return s.lead_distribution.HOT + s.lead_distribution.WARM + s.lead_distribution.COLD;
  }
  hotPct()  { return this.total() ? Math.round((this.stats()!.lead_distribution.HOT  / this.total()) * 100) : 0; }
  warmPct() { return this.total() ? Math.round((this.stats()!.lead_distribution.WARM / this.total()) * 100) : 0; }
  coldPct() { return this.total() ? Math.round((this.stats()!.lead_distribution.COLD / this.total()) * 100) : 0; }

  barPct(count: number): number {
    const max = Math.max(1, ...(this.stats()?.pipeline_by_stage.map(r => r.count) ?? [1]));
    return Math.round((count / max) * 100);
  }
}

import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, DiscoveryResult } from '../../core/services/api.service';

@Component({
  selector: 'app-lead-discovery',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div data-testid="discovery-page">
      <header class="mb-8">
        <p class="text-slate-400 text-sm">AI Sourcing</p>
        <h1 class="font-display text-4xl sm:text-5xl font-semibold tracking-tight">Lead Discovery</h1>
        <p class="text-slate-400 mt-2 max-w-2xl">Search the synthetic intelligence directory by niche and location. Add promising prospects to your pipeline in one click.</p>
      </header>

      <section class="glass rounded-2xl p-6 mb-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="label">Niche</label>
            <input class="input" [(ngModel)]="niche" placeholder="e.g. Fintech, SaaS, Healthcare"
                   data-testid="discovery-niche-input" />
          </div>
          <div>
            <label class="label">Location</label>
            <input class="input" [(ngModel)]="location" placeholder="e.g. New York, London"
                   data-testid="discovery-location-input" />
          </div>
          <div class="flex items-end">
            <button (click)="search()" class="btn-primary w-full" [disabled]="loading"
                    data-testid="discovery-search-btn">
              {{ loading ? 'Searching…' : 'Discover companies' }}
            </button>
          </div>
        </div>
      </section>

      <section *ngIf="results().length; else empty" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
               data-testid="discovery-results">
        <article *ngFor="let r of results(); let i = index" class="glass rounded-2xl p-5 flex flex-col gap-3">
          <header class="flex items-start justify-between gap-3">
            <div>
              <h3 class="font-display text-lg font-semibold">{{ r.name }}</h3>
              <p class="text-xs text-slate-400">{{ r.niche }} · {{ r.location }} · {{ r.employees }} ppl</p>
            </div>
            <span class="text-xs px-2 py-0.5 rounded-full"
                  [ngClass]="{ 'badge-hot': r.category==='HOT', 'badge-warm': r.category==='WARM', 'badge-cold': r.category==='COLD' }">
              {{ r.category }} · {{ r.score }}
            </span>
          </header>

          <div class="text-sm text-slate-300 space-y-1">
            <div><span class="text-slate-500">Budget:</span> \${{ r.estimated_budget.toLocaleString() }}</div>
            <div><span class="text-slate-500">Email:</span> {{ r.contact_email }}</div>
            <div><span class="text-slate-500">Site:</span> {{ r.website }}</div>
          </div>

          <div class="flex flex-wrap gap-1.5 mt-1">
            <span *ngFor="let req of r.requirements" class="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10">{{ req }}</span>
          </div>

          <button (click)="addToPipeline(r, i)" class="btn-primary mt-auto" [disabled]="adding[i]"
                  [attr.data-testid]="'discovery-add-btn-' + i">
            {{ adding[i] ? 'Adding…' : added[i] ? '✓ Added' : 'Add to Pipeline' }}
          </button>
        </article>
      </section>

      <ng-template #empty>
        <div *ngIf="!loading" class="glass rounded-2xl p-10 text-center text-slate-400" data-testid="discovery-empty">
          {{ searched ? 'No companies matched your filters.' : 'Enter a niche and location to discover prospects.' }}
        </div>
      </ng-template>
    </div>
  `
})
export class LeadDiscoveryComponent {
  private api = inject(ApiService);
  niche = '';
  location = '';
  loading = false;
  searched = false;
  results = signal<DiscoveryResult[]>([]);
  adding: boolean[] = [];
  added: boolean[] = [];

  search() {
    this.loading = true;
    this.searched = true;
    this.api.discover(this.niche, this.location).subscribe({
      next: (res) => {
        this.results.set(res.results);
        this.adding = res.results.map(() => false);
        this.added  = res.results.map(() => false);
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  addToPipeline(r: DiscoveryResult, idx: number) {
    this.adding[idx] = true;
    this.api.createLead({
      company_name: r.name,
      contact_name: r.contact_name,
      contact_email: r.contact_email,
      contact_phone: r.contact_phone,
      niche: r.niche,
      location: r.location,
      website: r.website,
      employees: r.employees,
      estimated_budget: r.estimated_budget,
      requirements: r.requirements,
      stage: 'NEW'
    }).subscribe({
      next: () => { this.adding[idx] = false; this.added[idx] = true; },
      error: () => { this.adding[idx] = false; }
    });
  }
}

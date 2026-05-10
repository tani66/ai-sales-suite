import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, AnalyseResult } from '../../core/services/api.service';

@Component({
  selector: 'app-analyser',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div data-testid="analyser-page">
      <header class="mb-8">
        <p class="text-slate-400 text-sm">Built-in Extraction</p>
        <h1 class="font-display text-4xl sm:text-5xl font-semibold tracking-tight">Requirement Analyser</h1>
        <p class="text-slate-400 mt-2 max-w-2xl">Drop a PDF, image (PNG/JPG) or text doc to extract budget, timeline and feature list.</p>
      </header>

      <section class="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div class="lg:col-span-2">
          <div
            class="glass rounded-3xl p-8 border-2 border-dashed transition-colors"
            [ngClass]="dragOver ? 'border-brand-500' : 'border-white/10'"
            (dragover)="onDragOver($event)"
            (dragleave)="dragOver=false"
            (drop)="onDrop($event)"
            data-testid="analyser-dropzone">
            <div class="text-center">
              <div class="mx-auto w-16 h-16 rounded-2xl bg-brand-600/15 border border-brand-500/30 flex items-center justify-center text-2xl mb-4">⤓</div>
              <h3 class="font-display text-xl font-semibold">Drag & drop your file</h3>
              <p class="text-sm text-slate-400 mt-1">PDF · PNG · JPG · TXT (max 10MB)</p>

              <label class="btn-primary mt-6 cursor-pointer" data-testid="analyser-pick-file">
                Browse file
                <input type="file" class="hidden"
                       accept=".pdf,.png,.jpg,.jpeg,.txt"
                       (change)="onPick($event)" />
              </label>

              <p *ngIf="file" class="mt-4 text-sm text-slate-300" data-testid="analyser-selected-file">
                Selected: <strong>{{ file.name }}</strong> ({{ (file.size/1024) | number:'1.0-0' }} KB)
              </p>
            </div>
          </div>

          <div class="glass rounded-2xl p-5 mt-5">
            <label class="label">Extra context (optional)</label>
            <textarea class="input min-h-[110px]" [(ngModel)]="context"
                      placeholder="Paste requirement summary or notes (helps when uploading images)…"
                      data-testid="analyser-context-input"></textarea>
            <button class="btn-primary w-full mt-4" (click)="analyse()" [disabled]="!file || loading"
                    data-testid="analyser-analyse-btn">
              {{ loading ? 'Analysing…' : 'Analyse document' }}
            </button>
            <p *ngIf="error" class="mt-3 text-sm text-red-400" data-testid="analyser-error">{{ error }}</p>
          </div>
        </div>

        <div class="lg:col-span-3">
          <ng-container *ngIf="result() as r; else hint">
            <div class="glass rounded-3xl p-6" data-testid="analyser-result">
              <header class="flex items-center justify-between mb-5">
                <div>
                  <h3 class="font-display text-xl font-semibold">Extraction Summary</h3>
                  <p class="text-xs text-slate-400">{{ r.file.name }}</p>
                </div>
                <span class="text-xs px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {{ r.extracted.features.length }} features detected
                </span>
              </header>

              <div class="grid grid-cols-2 gap-4 mb-6">
                <div class="bg-ink-900/60 border border-white/5 rounded-xl p-4">
                  <div class="text-xs text-slate-400">Budget Estimate</div>
                  <div class="font-display text-2xl mt-1">
                    {{ r.extracted.budget_estimate ? '$' + r.extracted.budget_estimate.toLocaleString() : '—' }}
                  </div>
                </div>
                <div class="bg-ink-900/60 border border-white/5 rounded-xl p-4">
                  <div class="text-xs text-slate-400">Timeline</div>
                  <div class="font-display text-2xl mt-1">{{ r.extracted.timeline || '—' }}</div>
                </div>
              </div>

              <div class="mb-6">
                <div class="text-xs text-slate-400 mb-2">Feature List</div>
                <div class="flex flex-wrap gap-2">
                  <span *ngFor="let f of r.extracted.features"
                        class="text-xs px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-200">{{ f }}</span>
                  <span *ngIf="!r.extracted.features.length" class="text-sm text-slate-500">No features extracted</span>
                </div>
              </div>

              <div>
                <div class="flex items-center justify-between mb-2">
                  <div class="text-sm font-medium">Match Meter</div>
                  <div class="text-sm tabular-nums">{{ r.match_percentage }}%</div>
                </div>
                <div class="h-3 rounded-full bg-white/5 overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-emerald-500 via-brand-400 to-brand-300 transition-all"
                       [style.width.%]="r.match_percentage" data-testid="analyser-match-bar"></div>
                </div>
                <p class="text-xs text-slate-400 mt-2">Company-to-client expertise overlap (your expertise: {{ r.expertise.join(', ') || 'none' }})</p>
              </div>

              <details class="mt-6">
                <summary class="cursor-pointer text-sm text-slate-400">Raw text preview</summary>
                <pre class="mt-3 text-xs text-slate-300 whitespace-pre-wrap bg-ink-900/60 p-4 rounded-xl border border-white/5">{{ r.raw_preview || '(no text extracted)' }}</pre>
              </details>
            </div>
          </ng-container>

          <ng-template #hint>
            <div class="glass rounded-3xl p-10 text-center text-slate-400 h-full flex items-center justify-center" data-testid="analyser-hint">
              Upload a file to see extraction results.
            </div>
          </ng-template>
        </div>
      </section>
    </div>
  `
})
export class AnalyserComponent {
  private api = inject(ApiService);
  file: File | null = null;
  context = '';
  loading = false;
  dragOver = false;
  error = '';
  result = signal<AnalyseResult | null>(null);

  onDragOver(e: DragEvent) { e.preventDefault(); this.dragOver = true; }
  onDrop(e: DragEvent) {
    e.preventDefault(); this.dragOver = false;
    const f = e.dataTransfer?.files?.[0]; if (f) this.file = f;
  }
  onPick(e: Event) {
    const input = e.target as HTMLInputElement;
    this.file = input.files?.[0] ?? null;
  }
  analyse() {
    if (!this.file) return;
    this.error = ''; this.loading = true;
    this.api.analyse(this.file, this.context).subscribe({
      next: (r) => { this.result.set(r); this.loading = false; },
      error: (e) => { this.loading = false; this.error = e?.error?.message || 'Analysis failed'; }
    });
  }
}

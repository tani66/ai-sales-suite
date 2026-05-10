import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface NavItem { label: string; path: string; icon: string; testid: string; }

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="hidden md:flex flex-col w-64 shrink-0 h-screen sticky top-0 glass border-r border-white/5"
           data-testid="sidebar">
      <div class="px-6 pt-6 pb-8">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-800 flex items-center justify-center shadow-glow">
            <span class="font-display font-bold text-white">AI</span>
          </div>
          <div>
            <div class="font-display text-lg font-semibold tracking-tight">SalesIntel</div>
            <div class="text-xs text-slate-400">Project Intelligence Suite</div>
          </div>
        </div>
      </div>

      <nav class="flex-1 px-3 space-y-1">
        <a *ngFor="let item of items"
           [routerLink]="item.path"
           routerLinkActive="bg-brand-600/15 text-white border-brand-500/40"
           [attr.data-testid]="item.testid"
           class="flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-300 border border-transparent hover:bg-white/5 hover:text-white transition-colors">
          <span class="text-lg w-5 text-center" [innerHTML]="item.icon"></span>
          <span class="font-medium">{{ item.label }}</span>
        </a>
      </nav>

      <div class="px-4 py-4 border-t border-white/5">
        <div class="flex items-center gap-3 mb-3">
          <div class="w-9 h-9 rounded-full bg-brand-700/40 border border-brand-500/30 flex items-center justify-center text-sm font-semibold">
            {{ initials() }}
          </div>
          <div class="min-w-0">
            <div class="text-sm font-semibold truncate">{{ auth.user()?.name }}</div>
            <div class="text-xs text-slate-400 truncate">{{ auth.user()?.email }}</div>
          </div>
        </div>
        <button (click)="logout()" class="btn-ghost w-full" data-testid="logout-btn">Logout</button>
      </div>
    </aside>
  `
})
export class SidebarComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  items: NavItem[] = [
    { label: 'Home',           path: '/home',      icon: '◈', testid: 'nav-home' },
    { label: 'Lead Discovery', path: '/discovery', icon: '◎', testid: 'nav-discovery' },
    { label: 'Analyser',       path: '/analyser',  icon: '⌘', testid: 'nav-analyser' },
    { label: 'Deal Pipeline',  path: '/pipeline',  icon: '⊟', testid: 'nav-pipeline' },
    { label: 'Projects',       path: '/projects',  icon: '◇', testid: 'nav-projects' }
  ];

  initials(): string {
    const n = this.auth.user()?.name || '';
    return n.split(' ').filter(Boolean).slice(0, 2).map(s => s[0]?.toUpperCase()).join('') || 'U';
  }

  logout() { this.auth.logout(); this.router.navigate(['/login']); }
}

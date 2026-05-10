import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './sidebar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent],
  template: `
    <div class="flex min-h-screen text-slate-100" data-testid="main-layout">
      <app-sidebar />
      <main class="flex-1 min-w-0 px-6 lg:px-10 py-8 scrollbar-slim">
        <router-outlet />
      </main>
    </div>
  `
})
export class MainLayoutComponent {}

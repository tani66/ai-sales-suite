import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Lead {
  id: string;
  company_name: string;
  contact_name?: string;
  contact_email?: string;
  contact_phone?: string;
  niche?: string;
  location?: string;
  website?: string;
  employees?: number;
  estimated_budget?: number;
  requirements?: string[];
  score: number;
  category: 'HOT' | 'WARM' | 'COLD';
  stage: 'NEW' | 'CONTACTED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON';
  notes?: string;
  updated_at?: string;
}

export interface DiscoveryResult {
  name: string;
  niche: string;
  location: string;
  employees: number;
  website: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  estimated_budget: number;
  requirements: string[];
  score: number;
  category: 'HOT' | 'WARM' | 'COLD';
}

export interface Project {
  id: string;
  name: string;
  client?: string;
  budget: number;
  status: 'PLANNING' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED';
  start_date: string;
  deadline?: string;
  progress: number;
  tasks: { id: string; title: string; done: boolean; created_at: string }[];
  meetings: { id: string; title: string; date: string; time: string; attendees: string[] }[];
  lead_id?: string;
}

export interface DashboardStats {
  totals: { total_revenue: number; active_projects: number; total_leads: number; conversion_rate: number };
  lead_distribution: { HOT: number; WARM: number; COLD: number };
  pipeline_by_stage: { stage: string; count: number }[];
}

export interface AnalyseResult {
  file: { name: string; size: number; type: string };
  extracted: { budget_estimate: number | null; timeline: string | null; features: string[] };
  match_percentage: number;
  expertise: string[];
  raw_preview: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;
  constructor(private http: HttpClient) {}

  // Dashboard
  stats(): Observable<DashboardStats> { return this.http.get<DashboardStats>(`${this.base}/dashboard/stats`); }

  // Leads
  discover(niche: string, location: string): Observable<{ count: number; results: DiscoveryResult[] }> {
    return this.http.post<{ count: number; results: DiscoveryResult[] }>(`${this.base}/leads/discover`, { niche, location });
  }
  listLeads(): Observable<Lead[]> { return this.http.get<Lead[]>(`${this.base}/leads`); }
  createLead(payload: Partial<Lead>): Observable<Lead> { return this.http.post<Lead>(`${this.base}/leads`, payload); }
  updateLead(id: string, payload: Partial<Lead>): Observable<{ lead: Lead; project: Project | null }> {
    return this.http.patch<{ lead: Lead; project: Project | null }>(`${this.base}/leads/${id}`, payload);
  }
  deleteLead(id: string): Observable<{ ok: boolean }> { return this.http.delete<{ ok: boolean }>(`${this.base}/leads/${id}`); }

  // Projects
  listProjects(): Observable<Project[]> { return this.http.get<Project[]>(`${this.base}/projects`); }
  updateProject(id: string, payload: Partial<Project>): Observable<Project> {
    return this.http.patch<Project>(`${this.base}/projects/${id}`, payload);
  }
  addTask(id: string, title: string): Observable<Project> {
    return this.http.post<Project>(`${this.base}/projects/${id}/tasks`, { title });
  }
  toggleTask(id: string, taskId: string): Observable<Project> {
    return this.http.patch<Project>(`${this.base}/projects/${id}/tasks/${taskId}/toggle`, {});
  }
  deleteTask(id: string, taskId: string): Observable<Project> {
    return this.http.delete<Project>(`${this.base}/projects/${id}/tasks/${taskId}`);
  }
  addMeeting(id: string, m: { title: string; date: string; time?: string; attendees?: string[] }): Observable<Project> {
    return this.http.post<Project>(`${this.base}/projects/${id}/meetings`, m);
  }
  deleteMeeting(id: string, meetingId: string): Observable<Project> {
    return this.http.delete<Project>(`${this.base}/projects/${id}/meetings/${meetingId}`);
  }

  // Analyser
  analyse(file: File, context = ''): Observable<AnalyseResult> {
    const fd = new FormData();
    fd.append('file', file);
    if (context) fd.append('context', context);
    return this.http.post<AnalyseResult>(`${this.base}/analyser/upload`, fd);
  }
}

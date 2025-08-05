import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { EvidenceRecord, TreeNode } from '../models/evidence';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class EvidenceService {
  private apiUrl = 'http://localhost:8080/api/evidence';
  private evidenceSubject = new BehaviorSubject<EvidenceRecord[]>([]);
  public evidence$ = this.evidenceSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    // Načtení mock dat při inicializaci
    this.loadMockData();
  }

  private async getAuthHeaders(): Promise<HttpHeaders> {
    const token = await this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  async getAllRecords(page: number = 0, size: number = 10, sort?: string): Promise<Observable<any>> {
    const headers = await this.getAuthHeaders();
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (sort) {
      params = params.set('sort', sort);
    }

    return this.http.get(`${this.apiUrl}`, { headers, params });
  }

  async getRecordById(id: string): Promise<Observable<EvidenceRecord>> {
    const headers = await this.getAuthHeaders();
    return this.http.get<EvidenceRecord>(`${this.apiUrl}/${id}`, { headers });
  }

  async createRecord(record: Partial<EvidenceRecord>): Promise<Observable<EvidenceRecord>> {
    const headers = await this.getAuthHeaders();
    return this.http.post<EvidenceRecord>(`${this.apiUrl}`, record, { headers });
  }

  async updateRecord(id: string, record: Partial<EvidenceRecord>): Promise<Observable<EvidenceRecord>> {
    const headers = await this.getAuthHeaders();
    return this.http.put<EvidenceRecord>(`${this.apiUrl}/${id}`, record, { headers });
  }

  async deleteRecord(id: string): Promise<Observable<void>> {
    const headers = await this.getAuthHeaders();
    return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers });
  }

  async searchRecords(query: string): Promise<Observable<EvidenceRecord[]>> {
    const headers = await this.getAuthHeaders();
    const params = new HttpParams().set('q', query);
    return this.http.get<EvidenceRecord[]>(`${this.apiUrl}/search`, { headers, params });
  }

  async getCategoryTree(): Promise<Observable<TreeNode[]>> {
    const headers = await this.getAuthHeaders();
    return this.http.get<TreeNode[]>(`${this.apiUrl}/categories/tree`, { headers });
  }

  // NOVÉ METODY PRO MOCK DATA
  createRecordMock(record: Partial<EvidenceRecord>): Observable<EvidenceRecord> {
    const currentData = this.evidenceSubject.value;
    const newRecord: EvidenceRecord = {
      id: record.id || this.generateId(),
      title: record.title || 'Nový záznam',
      description: record.description || '',
      category: record.category || 'Ostatní',
      status: record.status || 'draft' as any,
      priority: record.priority || 'medium' as any,
      createdDate: record.createdDate || new Date(),
      modifiedDate: record.modifiedDate || new Date(),
      createdBy: record.createdBy || 'current-user',
      assignedTo: record.assignedTo,
      metadata: record.metadata
    };

    const updatedData = [...currentData, newRecord];
    this.evidenceSubject.next(updatedData);

    return new BehaviorSubject(newRecord).asObservable();
  }

  updateRecordMock(id: string, updates: Partial<EvidenceRecord>): Observable<EvidenceRecord> {
    const currentData = [...this.evidenceSubject.value];
    const index = currentData.findIndex(record => record.id === id);

    if (index !== -1) {
      currentData[index] = { ...currentData[index], ...updates, modifiedDate: new Date() };
      this.evidenceSubject.next(currentData);
      return new BehaviorSubject(currentData[index]).asObservable();
    }

    throw new Error('Record not found');
  }

  deleteRecordMock(id: string): Observable<boolean> {
    const currentData = this.evidenceSubject.value;
    const filteredData = currentData.filter(record => record.id !== id);

    if (filteredData.length < currentData.length) {
      this.evidenceSubject.next(filteredData);
      return new BehaviorSubject(true).asObservable();
    }

    return new BehaviorSubject(false).asObservable();
  }

  getRecordByIdMock(id: string): EvidenceRecord | null {
    return this.evidenceSubject.value.find(record => record.id === id) || null;
  }

  // Mock data pro demonstraci
  getMockData(): EvidenceRecord[] {
    return this.evidenceSubject.value;
  }

  private loadMockData() {
    const mockData: EvidenceRecord[] = [
      {
        id: '1',
        title: 'Smlouva o dílo XYZ',
        description: 'Hlavní smlouva s dodavatelem systému',
        category: 'Smlouvy',
        status: 'active' as any,
        priority: 'high' as any,
        createdDate: new Date('2024-01-15'),
        modifiedDate: new Date('2024-08-01'),
        createdBy: 'Jan Novák',
        assignedTo: 'Marie Svobodová',
        metadata: {
          department: 'IT',
          project: 'Modernizace systémů',
          budget: '1500000'
        }
      },
      {
        id: '2',
        title: 'Faktura INV-2024-001',
        description: 'Faktura za licenční poplatky',
        category: 'Faktury',
        status: 'active' as any,
        priority: 'medium' as any,
        createdDate: new Date('2024-07-20'),
        modifiedDate: new Date('2024-07-20'),
        createdBy: 'Marie Svobodová',
        metadata: {
          department: 'Finance',
          budget: '45000'
        }
      }
    ];

    this.evidenceSubject.next(mockData);
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }
}

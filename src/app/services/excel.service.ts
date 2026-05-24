import { Injectable } from '@angular/core';
import { HttpClient, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UploadResponse, UploadRow } from '../models/intefaces';

@Injectable({
  providedIn: 'root',
})
export class ExcelService {
  // private apiUrl = 'https://corebrainwm.com/infor.Haleon.api/api';
  private apiUrl = 'https://localhost:7269/api';

  constructor(private http: HttpClient) {}

  parseExcel(file: File): Observable<HttpEvent<UploadResponse>> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<UploadResponse>(`${this.apiUrl}/Excel/parse-excel`, formData, {
      reportProgress: true,
      observe: 'events',
    });
  }
}
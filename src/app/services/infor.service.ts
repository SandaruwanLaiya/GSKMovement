import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class InforService {
  
  private apiUrl = 'https://localhost:7269/api';
  // private apiUrl = 'https://corebrainwm.com/infor.Haleon.api/api';
  private xmlApiUrl = 'http://10.11.5.69/infor.Haleon.xml.api';
  //private xmlApiUrl = 'http://localhost:5296';//http://localhost:5296

  constructor(private http: HttpClient) {}

  sendMovementData(documentNo: string) {
    return this.http.post(`${this.apiUrl}/infor/sendMovement`, { docNo: documentNo });
  }

  sendXmlData(documentNo: string) {
    return this.http.post(`${this.xmlApiUrl}/api/Haleon/sendXml`, { docNo: documentNo });
  }
  
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpEvent, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Inventory, SaveAllocationRequest,AllocationDetails, UploadResponse, UploadRow } from '../models/intefaces';

@Injectable({
  providedIn: 'root',
})
export class InventoryService {
  
    
  constructor(private http: HttpClient) {}
  // private apiUrl = 'https://corebrainwm.com/infor.Haleon.api/api';
  private apiUrl = 'https://localhost:7269/api';

  getInventory(sku: string, lot: string): Observable<Inventory[]> {
    console.log('Fetching inventory for SKU:', sku);
    return this.http.post<Inventory[]>(`${this.apiUrl}/Inventory`, { skuCode: sku, lotNo: lot });
  }

  getAlreadyAllocatedQty(selectedRow: string, documentNo: string): Observable<number> {
    return this.http.post<number>(`${this.apiUrl}/Inventory/alreadyAllocatedQty`, 
      { rowId: selectedRow, documentNo: documentNo });
  }
  // inventory.service.ts
  saveAllocation(rowId: string, documentNo: string, modal: any): Observable<any> {
    const payload: SaveAllocationRequest = {
      rowId:        rowId,
      documentNo:   documentNo,
      skuCode:      modal.sku,
      qtyInHand:    modal.qty,
      storeKey:     modal.storeKey,
      lotNo:        modal.lot,
      lpnNo:        modal.id,
      locationCode: modal.loc,
      packKey:      modal.packKey ?? '',
      status:       modal.sttype ?? '',
      statusRemark: modal.statusRemark ?? '',
      batchNo:      modal.batchno ?? '',
      mfgDate:      modal.mfdate ?? '',
      expDate:      modal.expdate ?? '',
      allocateQty:  modal.allocatQty,
      moveQty:      modal.moveQty
    };
    return this.http.post<any>(`${this.apiUrl}/Document/saveAllocation`, payload);
  }

  getAllocationData(documentNo: string): Observable<AllocationDetails[]> {
    return this.http.post<AllocationDetails[]>(`${this.apiUrl}/Document/allocationData`, { documentNo: documentNo });
  }

  getUploadedData(documentNo: string): Observable<UploadRow[]> {
  const params = new HttpParams().set('documentNo', documentNo);
  return this.http.get<UploadRow[]>(`${this.apiUrl}/Document/getUploadedDetails`, { params });
  }

}

import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import{UploadRow, InventoryRow, TransferRow, Inventory, AllocationDetails, UploadResponse} from '../models/intefaces';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpEventType, HttpResponse } from '@angular/common/http';
import * as XLSX from 'xlsx';
import { InventoryService } from '../services/inventory-service';
import { ExcelService } from '../services/excel.service';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { catchError, EMPTY, filter } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import { InforService } from '../services/infor.service';
import { AlertService } from '../services/alert.service';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './main.html',
  styleUrl: './main.scss',
})
export class Main implements OnInit {

  constructor(
    private http: HttpClient,
      private cdr: ChangeDetectorRef,
      private inventoryService: InventoryService,
      private excelService: ExcelService,
      private authService: AuthService,
      private inforService: InforService,
      private router: Router,
      private alertService: AlertService
    ) {}
    
  showLogoutModal = false;
  //progress
  progressPct = 0;
  isUploading = false;
  documentNo = '';
  isSending=false;

  //modal state
  modalOpen = false;
  selectedRowIndex: number | null = null;
  selectedRow:string = '';

  // editable modal fields
  modal = {
    sku: "",
    qty: 0,
    storeKey: "",
    lot: "",
    tqty: 0,
    id: '',
    loc: '',
    packKey: '',
    sttype: '',
    batchno: '',
    mfdate: '',
    expdate: '',
    statusRemark: '',
    toSTType: '',
    fromStatus: '',
    toStatus: '',
    moveType: '',
    moveQty:0,
    allocatQty:0
  };
  uploadData: UploadRow[] = [];
  //inventoryData: InventoryRow[] = [];
  inventoryData:Inventory[] = [];
  transferData: TransferRow[] = [];
  allocationData: AllocationDetails[] = [];

  ngOnInit(): void {}

  // helpers
  chipClass(status: string): string {
    const map: Record<string, string> = {
      AVAIL: 'active', SHIPPED: 'done', HOLD: 'pending', INBOUND: 'transit', RETURN: 'pending'
    };
    return map[status] ?? 'done';
  }

  isExpiringSoon(expiry: string): boolean {
    return expiry < '2026-01';
  }

  // upload simulate
  simulateUpload(): void {
    if (this.isUploading) return;
    this.isUploading = true;
    this.progressPct = 0;
    const interval = setInterval(() => {
      this.progressPct += Math.random() * 15;
      if (this.progressPct >= 100) {
        this.progressPct = 100;
        this.isUploading = false;
        clearInterval(interval);
      }
    }, 120);
  }

onFileChange(event: any) {
  if (this.isUploading) return;

  const file = event.target.files[0];
  if (!file) return;

  this.isUploading = true;
  this.progressPct = 0;
  this.uploadData  = [];

  this.excelService.parseExcel(file).pipe(
    catchError(err => {
      console.error('Upload error:', err);
      this.isUploading = false;
      this.progressPct = 0;
      this.cdr.detectChanges();
      return EMPTY;
    })
  ).subscribe(event => {
    if (event.type === HttpEventType.UploadProgress && event.total) {
      this.progressPct = Math.round((event.loaded / event.total) * 100);
      this.cdr.detectChanges();
    }

    if (event.type === HttpEventType.Response) {
      this.uploadData  = event.body?.data ?? [];
      this.documentNo = event.body?.summary.documentNo ?? '';
      this.progressPct = 100;
      this.isUploading = false;
      this.loadAllocationData(this.documentNo);
      // this.loadUploadedData(this.documentNo);
      console.log(`Loaded  ${this.uploadData.length} rows`);
      console.log(`Valid:   ${this.uploadData.filter(r => r.status === 'Y').length}`);
      console.log(`Invalid: ${this.uploadData.filter(r => r.status === 'N').length}`);

      this.cdr.detectChanges();
    }
  });
}

getInventory(index: number) {
  this.isUploading = true;
  this.progressPct = 0;
  this.selectedRowIndex = index;
  this.selectedRow = this.uploadData[index].rowId;
  // Simulate progress while waiting for API
  const interval = setInterval(() => {
    if (this.progressPct < 80) {
      this.progressPct += 10;
      this.cdr.detectChanges();
    }
  }, 200);

  this.inventoryService.getInventory(this.uploadData[index].sku,this.uploadData[index].lot).subscribe({
    next: (response) => {
      clearInterval(interval);        // ✅ stop the fake progress
      this.progressPct = 100;
      this.isUploading = false;

      if (response) {
        this.inventoryData = response;
        console.log('API response:', response);
        const inventoryCount = this.inventoryData.reduce(
          (total, item) => total + item.qty, 0
        );
      } else {
        alert('Unexpected API response format');
      }
      this.cdr.detectChanges();
    },
    error: (error) => {
      clearInterval(interval);        // ✅ stop on error too
      console.error('Error fetching inventory:', error);
      alert('Failed to fetch inventory.');
      this.isUploading = false;
      this.progressPct = 0;
    }
  });
}
  // modal
  async openModal(index: number): Promise<void> {
  this.isUploading = true;
  this.progressPct = 0;
  this.selectedRowIndex = index;

  // Simulate progress while waiting for API
  const interval = setInterval(() => {
    if (this.progressPct < 80) {
      this.progressPct += 10;
      this.cdr.detectChanges();
    }
  }, 200);

  try {
    var docRow = this.uploadData.find(r => r.rowId === this.selectedRow);
    if (docRow) {
      console.log('Selected Row:', docRow);
    } else {
      console.warn('Selected row not found in uploadData');
    }

    const r = this.inventoryData[index];
    var qtyInHand = r.qty - (r.qtyAllocated + r.qtyPicked + r.qtyPickInProcess);

    const alreadyAllocatedQty = await firstValueFrom(
      this.inventoryService.getAlreadyAllocatedQty(this.selectedRow, this.documentNo)
    );

    clearInterval(interval);       // ✅ stop fake progress
    this.progressPct = 100;
    this.isUploading = false;

    this.modal = {
      sku:        r.sku,//varSKUCode//varPackKey
      qty:        r.qty,//varQtyInHand
      storeKey:   r.storerkey,//Company
      lot:        r.lot,//varLOTNo
      tqty:       (r.qty ?? 0) + (r.pendingMoveIn ?? 0),
      id:         r.id,//varLPNo
      loc:        r.loc,//varLocationCode
      packKey:    r.sku,//varSKUCode
      sttype:     r.lottable01,//varStatus
      batchno:    r.lottable02,//varBatchNo
      mfdate:     r.lottable04,//dteMfgDate
      expdate:    r.lottable05,//dteExpDate
      fromStatus: docRow?.moveFromStatus ?? '',//varFromStatus
      toStatus:   docRow?.moveToStatus ?? '',//varToStatus
      statusRemark: r.status_remark,//varStatusRemark
      toSTType:   docRow?.toLoc ?? '',
      moveType:   docRow?.moveTypeDescription ?? '',
      moveQty:    docRow ? docRow.qty - alreadyAllocatedQty : 0,
      allocatQty: docRow ? Math.min(docRow.qty - alreadyAllocatedQty, qtyInHand) : 0
    };

    this.modalOpen = true;

  } catch (error) {
    clearInterval(interval);       // ✅ stop on error too
    console.error('Error opening modal:', error);
    alert('Failed to load allocation data.');
    this.isUploading = false;
    this.progressPct = 0;
  }

  this.cdr.detectChanges();
}
  closeModal(): void {
    this.modalOpen = false;
    this.selectedRowIndex = null;
    //grid data load and 
    //cdr changes
  }

  saveModal(): void {
    if (this.selectedRowIndex === null) return;

      if(this.modal.allocatQty > this.modal.moveQty){
        alert('Allocation quantity cannot exceed available move quantity.');
        return;
      }
      else if(this.modal.qty < this.modal.moveQty){
        alert('Available quantity is less than the requested move quantity.');
        return;
      }
      this.inventoryService
      .saveAllocation(this.selectedRow, this.documentNo, this.modal)
      .subscribe({
          next: () => {
            this.loadAllocationData(this.documentNo); // reload allocation grid
            this.loadUploadedData(this.documentNo);
            if (this.selectedRowIndex !== null) {
              this.inventoryData[this.selectedRowIndex].qtyAllocated = this.modal.allocatQty; // update allocated qty in inventory grid
            }
            this.alertService.success('Allocation saved successfully!');
            this.closeModal();
          },
          error: (err) => {
            let errmessage = 'Failed to save allocation.';
            if (err?.error) {
              if (typeof err.error === 'string') {
                errmessage = err.error;
              }
              else if (typeof err.error === 'object' && err.error.message) {
                errmessage = err.error.message;
              }
            }
            console.error('Allocation error:', errmessage);
            // alert(errmessage);
            this.alertService.error(errmessage);
          }
      });
      this.cdr.detectChanges();
      this.closeModal();
  }

loadAllocationData(documentNo: string): void {
  this.inventoryService.getAllocationData(documentNo).subscribe({
    next: (data) => {
      this.allocationData = data;
      console.log('Allocation data loaded:', data);
      this.cdr.detectChanges();
    },
    error: (err) => console.error('Failed to load allocation data:', err)
  });
}

  // delete
  deleteTransfer(index: number): void {
    this.transferData.splice(index, 1);
  }

  LogoutAction(): void {
    this.showLogoutModal = false;
    this.authService.logout();
    this.router.navigate(['/login']);
}

  

  loadUploadedData(documentNo: string): void {
    this.inventoryService.getUploadedData(documentNo).subscribe({
      next: (data) => {
        this.uploadData = data;
        console.log('Uploaded data loaded:', data);
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Failed to load uploaded data:', err)
    });
  }

  refreshData() {
    //clear all the data 
    this.uploadData = [];
    this.inventoryData = [];
    this.allocationData = [];
    this.selectedRowIndex = null;
    this.documentNo = '';
  }

  sendMovementData(): void {
    if (!this.documentNo) {
      alert('No document to send. Please upload an Excel file first.');
      return;
    }
    this.isSending = true;
    this.inforService.sendMovementData(this.documentNo).subscribe({
      next: () => {
        alert('Movement data sent successfully!');
        this.refreshData();
        this.isSending = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to send movement data:', err);
        alert('Failed to send movement data.');
        this.loadAllocationData(this.documentNo);
        this.loadUploadedData(this.documentNo);
        this.isSending = false;
        this.cdr.detectChanges();
      }
    });

  }
}

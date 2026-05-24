export interface UploadRow {
  docDetID:number;
  line: string;
  sku: string;
  lot: string;
  fromLoc: string;
  toLoc: string;
  moveType: string;
  moveTypeDescription: string;
  moveFromStatus: string;
  moveToStatus: string;
  qty: number;
  reason: string;
  rowId: string;
  status: string;
  plant: string;
  movedQty: number;
}

export interface Inventory{
  sku:string;
  storerkey:string;
  lot:string;
  loc:string;
  id:string;
  qty:number;
  qtyAllocated:number;
  qtyPicked:number;
  qtyPickInProcess:number;
  pendingMoveIn:number;
  lottable01:string;
  lottable02:string;
  lottable03:string;
  lottable04:string;
  lottable05:string;
  lottable06:string;
  lottable07:string;
  lottable08:string;
  lottable09:string;
  lottable10:string;
  link:string;
  status:string;
  status_remark:string;
  serialkey:string;
}

export interface InventoryRow {
  line: string;
  uom: string;
  pl: string;
  lot: string;
  caseNo: string;
  fromLoc: string;
  fromSt: string;
  toCity: string;
  sku: string;
  prod: string;
  move: string;
  toSt: string;
  manuf: string;
  expiry: string;
  qty: string;
  alloc: string;
  reason: string;
  lp: string;
  pack: string;
  rec: string;
  // editable
  storeKey: string;
  balance: string;
  tqty: string;
  lot10: string;
}

export interface TransferRow {
  sku: string;
  stateCode: string;
  lot: string;
  location: string;
  uom: string;
  toLoc: string;
  toState: string;
  toLot: string;
  packageType: string;
  fromLp: string;
  toLp: string;
  tqty: string;
}

export interface UploadResponse {
  data: UploadRow[];
  summary: {
    total:   number;
    valid:   number;
    invalid: number;
    documentNo: string;
  };
}


export interface AllocationDetails{
  documentDetAllocationID:number;
  documentDetailID:number;
  documentID:number;
  rowId:string;  
  lpnNo:string;
  skuCode:string;
  locationCode:string;
  lotNo:string;
  packKey:string;
  status:string;
  batchNo:string;
  mfgDate:string;
  expDate:string;
  qtyInHand:number;
  allocatedQty:number;
  moveType:string;
  moveQty:number;
  isInforComplete:boolean;
  transferKey:string;
}

// Add this interface to your models
export interface SaveAllocationRequest {
  rowId:        string;
  documentNo:   string;
  skuCode:      string;
  qtyInHand:    number;
  storeKey:     string;
  lotNo:        string;
  lpnNo:        string;
  locationCode: string;
  packKey:      string;
  status:       string;
  statusRemark: string;
  batchNo:      string;
  mfgDate:      string;
  expDate:      string;
  allocateQty:  number;
  moveQty:      number;
}
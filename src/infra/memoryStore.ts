export interface RFQParams {
  id: string;
  takerId: string;
  assetPair: string;
  notional: number;
  expiry: Date;
}
export interface Quote {
  makerId: string;
  rfqId: string;
  price: number;
  timestamp: Date;
}
export class MemoryStore {
  rfqs = new Map<string, RFQParams>();
  quotes = new Map<string, Quote[]>();
}
import { MemoryStore, RFQParams, Quote } from "../infra/memoryStore";
import { TrustedContext } from "../infra/trustedContext";

export class RFQService {
  constructor(private store: MemoryStore, private enclave: TrustedContext) {}

  createRFQ(takerId: string, assetPair: string, notional: number, expiry: Date): RFQParams {
    const id = `${Date.now()}`;
    const rfq = { id, takerId, assetPair, notional, expiry };
    this.store.rfqs.set(id, rfq);
    this.store.quotes.set(id, []);
    return rfq;
  }

  submitQuote(rfqId: string, makerId: string, price: number): Quote {
    const rfq = this.store.rfqs.get(rfqId);
    if (!rfq) throw new Error("RFQ not found");
    if (rfq.expiry < new Date()) throw new Error("RFQ expired");

    const quotes = this.store.quotes.get(rfqId)!;
    if (quotes.some((q) => q.makerId === makerId)) throw new Error("Maker already quoted");

    const quote: Quote = { makerId, rfqId, price, timestamp: new Date() };
    quotes.push(quote);
    return quote;
  }

  getQuotes(role: "taker" | "maker", rfqId: string, makerId?: string): Quote[] {
    const all = this.store.quotes.get(rfqId) || [];
    if (role === "taker") return all;
    if (role === "maker" && makerId) return all.filter((q) => q.makerId === makerId);
    throw new Error("Unauthorized role access");
  }
}
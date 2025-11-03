import { RFQService } from "../service/rfqService";
import { MemoryStore } from "../infra/memoryStore";
import { TrustedContext } from "../infra/trustedContext";

describe("RFQ Service Fairness & Flow", () => {
  const store = new MemoryStore();
  const enclave = new TrustedContext("RFQ-TEE");
  const service = new RFQService(store, enclave);

  test("should create RFQ and submit maker quotes", () => {
    const rfq = service.createRFQ("taker1", "BTC/USDT", 10, new Date(Date.now() + 60000));
    const q1 = service.submitQuote(rfq.id, "makerA", 100);
    expect(q1.price).toBe(100);
    const q2 = service.submitQuote(rfq.id, "makerB", 105);
    expect(service.getQuotes("taker", rfq.id)).toHaveLength(2);
  });

  test("should enforce fairness (maker sees only their quote)", () => {
    const rfq = service.createRFQ("taker2", "ETH/USDT", 5, new Date(Date.now() + 60000));
    service.submitQuote(rfq.id, "makerA", 200);
    service.submitQuote(rfq.id, "makerB", 210);
    const makerAQuotes = service.getQuotes("maker", rfq.id, "makerA");
    expect(makerAQuotes).toHaveLength(1);
    expect(makerAQuotes[0].price).toBe(200);
  });
});
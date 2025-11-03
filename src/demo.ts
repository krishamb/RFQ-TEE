import { RFQService } from "./service/rfqService";
import { MemoryStore } from "./infra/memoryStore";
import { TrustedContext } from "./infra/trustedContext";

const store = new MemoryStore();
const enclave = new TrustedContext("RFQ-TEE");
const service = new RFQService(store, enclave);

const rfq = enclave.execute(() =>
  service.createRFQ("taker1", "BTC/USDT", 100, new Date(Date.now() + 60000))
);
console.log("RFQ created:", rfq);

enclave.execute(() => service.submitQuote(rfq.id, "makerA", 99000));
enclave.execute(() => service.submitQuote(rfq.id, "makerB", 99500));

console.log("Taker view:", service.getQuotes("taker", rfq.id));
console.log("MakerA view:", service.getQuotes("maker", rfq.id, "makerA"));
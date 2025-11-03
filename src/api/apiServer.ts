import express from "express";
import bodyParser from "body-parser";
import { MemoryStore } from "../infra/memoryStore";
import { TrustedContext } from "../infra/trustedContext";
import { RFQService } from "../service/rfqService";
import { EligibilityService } from "../service/eligibilityService";
import http from "http";
import { Server as SocketIOServer } from "socket.io";

const app = express();
app.use(bodyParser.json());

const server = http.createServer(app);
const io = new SocketIOServer(server);

const store = new MemoryStore();
const enclave = new TrustedContext("RFQ-TEE");
const rfqService = new RFQService(store, enclave);

app.post("/rfq", (req, res) => {
  const { takerId, assetPair, notional, expiry } = req.body;
  try {
    const rfq = enclave.execute(() =>
      rfqService.createRFQ(takerId, assetPair, notional, new Date(expiry))
    );
    io.emit("rfq_created", rfq.params);
    res.status(201).json(rfq.params);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.post("/quote", (req, res) => {
  const { rfqId, makerId, price } = req.body;
  try {
    if (!EligibilityService.isMakerEligible(makerId)) throw new Error("Maker not eligible to quote");
    const quote = enclave.execute(() => rfqService.submitQuote(rfqId, makerId, price));
    io.emit("quote_submitted", { makerId, rfqId, price });
    res.status(201).json(quote);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

app.get("/quotes/:rfqId/:role/:makerId?", (req, res) => {
  const { rfqId, role, makerId } = req.params;
  try {
    const quotes = enclave.execute(() => rfqService.getQuotes(role as "taker" | "maker", rfqId, makerId));
    res.status(200).json(quotes);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

const PORT = 4000;
server.listen(PORT, () => console.log(`RFQ API running on port ${PORT}`));
import { ethers } from "ethers";

export class ContractAdapter {
  private provider: ethers.JsonRpcProvider;
  private contract: ethers.Contract;

  constructor(rpcUrl: string, contractAddress: string, abi: any) {
    this.provider = new ethers.JsonRpcProvider(rpcUrl);
    const signer = this.provider.getSigner();
    this.contract = new ethers.Contract(contractAddress, abi, signer);
  }

  async registerRFQ(rfqHash: string, takerId: string): Promise<void> {
    console.log(`[OnChain] Registering RFQ: ${rfqHash}`);
    const tx = await this.contract.registerRFQ(rfqHash, takerId);
    await tx.wait();
    console.log(`[OnChain] RFQ Registered with tx: ${tx.hash}`);
  }
}
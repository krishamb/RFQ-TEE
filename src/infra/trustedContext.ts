export class TrustedContext {
  constructor(private name: string) {}

  execute<T>(fn: () => T): T {
    console.log(`[TEE:${this.name}] Executing trusted operation...`);
    const result = fn();
    console.log(`[TEE:${this.name}] Execution complete.`);
    return result;
  }
}
export class EligibilityService {
  private static whitelist = new Set(["makerA", "makerB", "makerC"]);

  static isMakerEligible(makerId: string): boolean {
    return this.whitelist.has(makerId);
  }
  static addMaker(makerId: string) {
    this.whitelist.add(makerId);
  }
  static removeMaker(makerId: string) {
    this.whitelist.delete(makerId);
  }
}
import { EligibilityService } from "../service/eligibilityService";

describe("EligibilityService", () => {
  test("should verify eligible makers", () => {
    expect(EligibilityService.isMakerEligible("makerA")).toBe(true);
    expect(EligibilityService.isMakerEligible("unknown")).toBe(false);
  });
  test("should dynamically add and remove makers", () => {
    EligibilityService.addMaker("newMaker");
    expect(EligibilityService.isMakerEligible("newMaker")).toBe(true);
    EligibilityService.removeMaker("newMaker");
    expect(EligibilityService.isMakerEligible("newMaker")).toBe(false);
  });
});
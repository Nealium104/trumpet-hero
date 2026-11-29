import {
  combinationToBitmask,
  convertValveToBit,
  withValvePressed,
  withValveReleased,
  isValvePressed
} from "./combination.js";

export class Trumpet {
  constructor(combinationBitmask = 0b000) {
      this.combinationBitmask = combinationBitmask;
  }

  getCombinationBitmask() {
    return this.combinationBitmask;
  }

  // translate and store valve combination to a bitmask
  setCombinationBitmask(combinationBitmask) {
    this.combinationBitmask = combinationBitmask;
    return this.combinationBitmask;
  }

  pressValve(valve) {
    const currentCombination = this.getCombinationBitmask();
    const newCombination = withValvePressed(currentCombination, valve);
    this.setCombinationBitmask(newCombination);
    return this.getCombinationBitmask();
  }

  releaseValve(valve) {
    const currentCombination = this.getCombinationBitmask();
    const newCombination = withValveReleased(currentCombination, valve);
    this.setCombinationBitmask(newCombination);
    return this.getCombinationBitmask();
  }

  isValvePressed(valve) {
    return isValvePressed(valve, this.getCombinationBitmask())
  }

}

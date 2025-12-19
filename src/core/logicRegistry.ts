import Decimal from "decimal.js";
import type { BusinessConfig } from "./types.js";

/**
 * Interface that all business logic implementations must follow.
 * Defines the contract for calculating costs and revenue.
 */
export interface BusinessLogic {
  /**
   * Calculate the cost to upgrade from current level to next level.
   * @param currentLevel - The current level of the business (0 for initial purchase)
   * @returns The cost in Decimal format
   */
  calculateUpgradeCost(currentLevel: number): Decimal;
  
  /**
   * Calculate the raw revenue per tick at a given level.
   * This is before efficiency modifiers are applied.
   * @param level - The current level of the business
   * @returns The raw revenue in Decimal format
   */
  calculateRawRevenue(level: number): Decimal;
}

/**
 * LINEAR_SIMPLE Logic Implementation
 * 
 * Formulas:
 * - Upgrade Cost: baseCost × (growthFactor)^level
 * - Raw Revenue: level × baseRevenue
 * 
 * This is the simplest business model, suitable for starter businesses
 * like the Lemonade Stand.
 */
class LinearSimpleLogic implements BusinessLogic {
  private baseCost: Decimal;
  private baseRevenue: Decimal;
  private growthFactor: Decimal;

  constructor(params: BusinessConfig["params"]) {
    // Convert all numeric parameters to Decimal for precision
    this.baseCost = new Decimal(params.baseCost);
    this.baseRevenue = new Decimal(params.baseRevenue);
    this.growthFactor = new Decimal(params.growthFactor);
  }

  calculateUpgradeCost(currentLevel: number): Decimal {
    // For initial purchase (level 0 -> 1), we need the cost at level 0
    // For upgrades, cost at the level we're buying
    // Formula: baseCost × (growthFactor)^level
    // When buying level 1 (currentLevel=0), this gives baseCost × 1 = baseCost
    // When buying level 2 (currentLevel=1), this gives baseCost × growthFactor
    return this.baseCost.times(this.growthFactor.pow(currentLevel));
  }

  calculateRawRevenue(level: number): Decimal {
    // Linear scaling: revenue increases directly with level
    // Formula: level × baseRevenue
    if (level === 0) {
      return new Decimal(0); // No revenue if not owned
    }
    return new Decimal(level).times(this.baseRevenue);
  }
}

/**
 * Factory function that creates the appropriate BusinessLogic instance
 * based on the business configuration's logicType.
 * 
 * This is the core of the data-driven design: new logic types can be added
 * here without changing any other code.
 * 
 * @param config - The business configuration containing logicType and params
 * @returns A BusinessLogic instance for calculating costs and revenue
 * @throws Error if the logicType is not recognized
 */
export function getBusinessLogic(config: BusinessConfig): BusinessLogic {
  switch (config.logicType) {
    case "LINEAR_SIMPLE":
      return new LinearSimpleLogic(config.params);
    default:
      throw new Error(`Unknown logic type: ${config.logicType}. Please implement this logic type in logicRegistry.ts`);
  }
}


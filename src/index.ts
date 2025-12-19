/**
 * Edu-Tycoon Core Game Engine
 * Main entry point for the headless game engine.
 * 
 * This file exports the public API that consumers can use.
 */

// Core Types
export type {
  LogicType,
  SkillConfig,
  BusinessConfig,
  BusinessState,
  GameState
} from "./core/types.js";

// Game Store (Main API)
export { useGameStore } from "./store/useGameStore.js";

// Configuration Data
export { SKILLS, BUSINESSES, getSkillById, getBusinessById } from "./config/gameData.js";

// Logic Registry (For advanced usage)
export type { BusinessLogic } from "./core/logicRegistry.js";
export { getBusinessLogic } from "./core/logicRegistry.js";

// Efficiency Calculator (For advanced usage)
export {
  calculateEfficiency,
  getMissingSkills,
  calculateSkillBenefit
} from "./core/efficiency.js";

/**
 * Example Usage:
 * 
 * ```typescript
 * import { useGameStore, BUSINESSES } from 'edu-tycoon-engine';
 * 
 * const store = useGameStore.getState();
 * 
 * // Buy a business
 * store.buyUpgrade("biz_lemonade_stand");
 * 
 * // Learn a skill
 * store.unlockSkill("skill_financial_literacy");
 * 
 * // Run game loop
 * setInterval(() => {
 *   store.tick(1); // 1 second tick
 * }, 1000);
 * 
 * // Get current state
 * console.log(`Money: $${store.money.toString()}`);
 * console.log(`Revenue: $${store.getCurrentRevenue("biz_lemonade_stand")?.toString()}/s`);
 * ```
 */


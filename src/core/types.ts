import Decimal from "decimal.js";

/**
 * Available logic types for business calculations.
 * Extensible for future models like "BANKING", "IT_PROJECT", etc.
 */
export type LogicType = "LINEAR_SIMPLE";

/**
 * Quiz question for skill learning.
 */
export interface QuizQuestion {
  id: string;
  prompt: string;
  options: [string, string, string]; // Exactly 3 options
  correctIndex: 0 | 1 | 2; // Index of the correct answer
}

/**
 * Configuration for a skill that can be learned by the player.
 * Skills reduce penalties when operating businesses that require them.
 */
export interface SkillConfig {
  id: string;
  name: string;
  bookInfo: {
    title: string;
    author: string;
    summary: string;
  };
  /**
   * Penalty weight (0.0 to 1.0) applied when this skill is missing.
   * Higher values mean greater efficiency loss without the skill.
   */
  penaltyWeight: number;
  /**
   * Learning content for the modal flow.
   */
  learning: {
    pages: string[]; // Book summary split into pages
    quiz: {
      questions: [QuizQuestion, QuizQuestion, QuizQuestion]; // Exactly 3 questions
    };
  };
}

/**
 * Configuration for a business that can be owned and upgraded.
 * This is the static content definition read from config.
 */
export interface BusinessConfig {
  id: string;
  name: string;
  description: string;
  /**
   * Array of skill IDs required for 100% efficiency.
   * Missing skills will reduce revenue based on their penaltyWeight.
   */
  reqSkills: string[];
  
  /**
   * The logic type determines which calculation formula to use.
   * Maps to a specific implementation in the Logic Registry.
   */
  logicType: LogicType;
  
  /**
   * Parameters specific to the chosen logicType.
   * Different logic types may use different parameters.
   */
  params: {
    baseCost: number;      // Cost to buy Level 1
    baseRevenue: number;   // Revenue per second at Level 1
    growthFactor: number;  // Cost multiplier (e.g., 1.07)
    [key: string]: any;    // Allow flexibility for future models
  };
}

/**
 * Runtime state of a single business instance.
 * Tracks ownership and upgrade level.
 */
export interface BusinessState {
  level: number;        // 0 = Not owned, 1+ = Owned with upgrades
  isUnlocked: boolean;  // true once the business has been purchased
}

/**
 * Complete game state stored in Zustand and persisted to localStorage.
 * This is the "memory" of the game engine.
 */
export interface GameState {
  money: Decimal;                              // Player's wallet (using Decimal for precision)
  startTime: number;                           // Unix timestamp when game started
  lastSaveTime: number;                        // Unix timestamp of last save
  businesses: Record<string, BusinessState>;   // Dynamic state of all businesses
  unlockedSkills: string[];                    // IDs of skills the player has learned
}


import { create } from "zustand";
import { persist, createJSONStorage, StateStorage } from "zustand/middleware";
import Decimal from "decimal.js";
import type { GameState, BusinessState } from "../core/types.js";
import { getBusinessLogic } from "../core/logicRegistry.js";
import { calculateEfficiency } from "../core/efficiency.js";
import { useGameContentStore } from "./useGameContentStore.js";

/**
 * Custom storage adapter to handle Decimal serialization.
 * Decimal objects can't be directly stored in localStorage, so we convert them to strings.
 */
const customStorage: StateStorage = {
  getItem: (name: string): string | null => {
    const str = localStorage.getItem(name);
    if (!str) return null;
    
    try {
      const parsed = JSON.parse(str);
      // Convert money string back to Decimal object
      if (parsed.state && parsed.state.money) {
        parsed.state.money = new Decimal(parsed.state.money);
      }
      return JSON.stringify(parsed);
    } catch (error) {
      console.error("Error parsing stored game state:", error);
      return null;
    }
  },
  
  setItem: (name: string, value: string): void => {
    try {
      const parsed = JSON.parse(value);
      // Convert Decimal to string for storage
      if (parsed.state && parsed.state.money) {
        parsed.state = {
          ...parsed.state,
          money: parsed.state.money.toString()
        };
      }
      localStorage.setItem(name, JSON.stringify(parsed));
    } catch (error) {
      console.error("Error saving game state:", error);
    }
  },
  
  removeItem: (name: string): void => {
    localStorage.removeItem(name);
  }
};

/**
 * Initialize the businesses state from the content store.
 * Each business starts at level 0 (not purchased).
 */
function initializeBusinesses(): Record<string, BusinessState> {
  const businesses: Record<string, BusinessState> = {};
  const contentStore = useGameContentStore.getState();
  const allBusinesses = contentStore.businesses;
  
  for (const business of allBusinesses) {
    businesses[business.id] = {
      level: 0,
      isUnlocked: false
    };
  }
  
  return businesses;
}

/**
 * Game Store Interface
 * Defines all state and actions available to the game.
 */
interface GameStore extends GameState {
  // Actions
  tick: (deltaTime: number) => void;
  buyUpgrade: (businessId: string) => boolean;
  unlockSkill: (skillId: string) => boolean;
  resetGame: () => void;
  syncBusinessesWithContent: () => void;
  
  // Helper getters
  getUpgradeCost: (businessId: string) => Decimal | null;
  getCurrentRevenue: (businessId: string) => Decimal | null;
  getEfficiency: (businessId: string) => number | null;
}

/**
 * Create the Zustand store with persistence.
 * This is the "brain" of the game engine.
 */
export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      // Initial State
      money: new Decimal(100), // Starting cash
      startTime: Date.now(),
      lastSaveTime: Date.now(),
      businesses: initializeBusinesses(),
      unlockedSkills: [],

      /**
       * TICK ACTION - The Game Loop
       * Called every second to generate revenue from all unlocked businesses.
       * 
       * @param deltaTime - Time elapsed in seconds (typically 1.0)
       */
      tick: (deltaTime: number) => {
        const state = get();
        const contentStore = useGameContentStore.getState();
        const allBusinesses = contentStore.businesses;
        const allSkills = contentStore.skills;
        let totalRevenue = new Decimal(0);

        // Iterate through all businesses
        for (const businessConfig of allBusinesses) {
          const businessState = state.businesses[businessConfig.id];
          
          // Skip if business is not unlocked or at level 0
          if (!businessState || !businessState.isUnlocked || businessState.level === 0) {
            continue;
          }

          // Get the logic calculator for this business
          const logic = getBusinessLogic(businessConfig);
          
          // Calculate raw revenue per second
          const rawRevenue = logic.calculateRawRevenue(businessState.level);
          
          // Calculate efficiency modifier based on skills
          const efficiency = calculateEfficiency(
            businessConfig,
            state.unlockedSkills,
            allSkills
          );
          
          // Calculate final revenue: raw * efficiency * deltaTime
          const finalRevenue = rawRevenue.times(efficiency).times(deltaTime);
          
          totalRevenue = totalRevenue.plus(finalRevenue);
        }

        // Add revenue to wallet
        set(state => ({
          money: state.money.plus(totalRevenue),
          lastSaveTime: Date.now()
        }));
      },

      /**
       * BUY UPGRADE ACTION
       * Purchase a business (if level 0) or upgrade it to the next level.
       * 
       * @param businessId - The ID of the business to buy/upgrade
       * @returns true if successful, false if insufficient funds or invalid business
       */
      buyUpgrade: (businessId: string): boolean => {
        const state = get();
        const contentStore = useGameContentStore.getState();
        
        // Find the business config
        const businessConfig = contentStore.getBusinessById(businessId);
        if (!businessConfig) {
          console.error(`Business not found: ${businessId}`);
          return false;
        }

        // Get current business state
        const businessState = state.businesses[businessId];
        if (!businessState) {
          console.error(`Business state not initialized: ${businessId}`);
          return false;
        }

        // Calculate upgrade cost
        const logic = getBusinessLogic(businessConfig);
        const upgradeCost = logic.calculateUpgradeCost(businessState.level);

        // Check if player has enough money
        if (state.money.lessThan(upgradeCost)) {
          console.log(`Insufficient funds. Need ${upgradeCost.toString()}, have ${state.money.toString()}`);
          return false;
        }

        // Perform the upgrade
        set(state => ({
          money: state.money.minus(upgradeCost),
          businesses: {
            ...state.businesses,
            [businessId]: {
              level: businessState.level + 1,
              isUnlocked: true // Mark as unlocked on first purchase
            }
          },
          lastSaveTime: Date.now()
        }));

        return true;
      },

      /**
       * UNLOCK SKILL ACTION
       * Learn a new skill, which improves efficiency for relevant businesses.
       * 
       * @param skillId - The ID of the skill to unlock
       * @returns true if successful, false if already unlocked or invalid skill
       */
      unlockSkill: (skillId: string): boolean => {
        const state = get();
        const contentStore = useGameContentStore.getState();
        
        // Check if skill exists
        const skill = contentStore.getSkillById(skillId);
        if (!skill) {
          console.error(`Skill not found: ${skillId}`);
          return false;
        }

        // Check if already unlocked
        if (state.unlockedSkills.includes(skillId)) {
          console.log(`Skill already unlocked: ${skillId}`);
          return false;
        }

        // Add skill to unlocked skills
        set(state => ({
          unlockedSkills: [...state.unlockedSkills, skillId],
          lastSaveTime: Date.now()
        }));

        return true;
      },

      /**
       * RESET GAME ACTION
       * Clear all progress and start fresh.
       */
      resetGame: () => {
        set({
          money: new Decimal(100),
          startTime: Date.now(),
          lastSaveTime: Date.now(),
          businesses: initializeBusinesses(),
          unlockedSkills: []
        });
      },

      /**
       * SYNC BUSINESSES WITH CONTENT
       * Ensure all businesses from content store exist in game state.
       * Called when admin adds/removes businesses.
       */
      syncBusinessesWithContent: () => {
        const state = get();
        const contentStore = useGameContentStore.getState();
        const allBusinesses = contentStore.businesses;
        const updatedBusinesses = { ...state.businesses };
        
        // Add any new businesses
        for (const business of allBusinesses) {
          if (!updatedBusinesses[business.id]) {
            updatedBusinesses[business.id] = {
              level: 0,
              isUnlocked: false
            };
          }
        }
        
        set({ businesses: updatedBusinesses });
      },

      /**
       * HELPER: Get the cost to upgrade a business to the next level.
       */
      getUpgradeCost: (businessId: string): Decimal | null => {
        const state = get();
        const contentStore = useGameContentStore.getState();
        const businessConfig = contentStore.getBusinessById(businessId);
        const businessState = state.businesses[businessId];
        
        if (!businessConfig || !businessState) {
          return null;
        }

        const logic = getBusinessLogic(businessConfig);
        return logic.calculateUpgradeCost(businessState.level);
      },

      /**
       * HELPER: Get the current revenue per second for a business.
       */
      getCurrentRevenue: (businessId: string): Decimal | null => {
        const state = get();
        const contentStore = useGameContentStore.getState();
        const businessConfig = contentStore.getBusinessById(businessId);
        const businessState = state.businesses[businessId];
        
        if (!businessConfig || !businessState || businessState.level === 0) {
          return new Decimal(0);
        }

        const logic = getBusinessLogic(businessConfig);
        const rawRevenue = logic.calculateRawRevenue(businessState.level);
        const allSkills = contentStore.skills;
        const efficiency = calculateEfficiency(
          businessConfig,
          state.unlockedSkills,
          allSkills
        );
        
        return rawRevenue.times(efficiency);
      },

      /**
       * HELPER: Get the current efficiency for a business.
       */
      getEfficiency: (businessId: string): number | null => {
        const state = get();
        const contentStore = useGameContentStore.getState();
        const businessConfig = contentStore.getBusinessById(businessId);
        
        if (!businessConfig) {
          return null;
        }

        const allSkills = contentStore.skills;
        return calculateEfficiency(
          businessConfig,
          state.unlockedSkills,
          allSkills
        );
      }
    }),
    {
      name: "edu-tycoon-game-storage",
      storage: createJSONStorage(() => customStorage)
    }
  )
);


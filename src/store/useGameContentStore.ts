import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { SkillConfig, BusinessConfig } from "../core/types.js";
import { SKILLS as DEFAULT_SKILLS, BUSINESSES as DEFAULT_BUSINESSES } from "../config/gameData.js";

/**
 * Content overrides that can be edited by admin.
 * Partial overrides allow editing only specific fields.
 */
interface ContentOverrides {
  skills: Partial<Record<string, Partial<SkillConfig>>>;
  businesses: Partial<Record<string, Partial<BusinessConfig>>>;
}

/**
 * Game Content Store Interface
 * Manages editable game content with localStorage persistence.
 */
interface GameContentStore {
  // State
  overrides: ContentOverrides;
  
  // Computed state - exposed as selectors for Zustand reactivity
  skills: SkillConfig[];
  businesses: BusinessConfig[];
  
  // Helper getters (for non-reactive access)
  getSkillById: (id: string) => SkillConfig | undefined;
  getBusinessById: (id: string) => BusinessConfig | undefined;
  
  // Actions
  updateSkill: (skillId: string, updates: Partial<SkillConfig>) => void;
  updateBusiness: (businessId: string, updates: Partial<BusinessConfig>) => void;
  resetContent: () => void;
  
  // Internal: compute merged content
  _computeSkills: () => SkillConfig[];
  _computeBusinesses: () => BusinessConfig[];
}

/**
 * Merge default config with overrides.
 */
function mergeSkill(defaultSkill: SkillConfig, override?: Partial<SkillConfig>): SkillConfig {
  // #region agent log
  fetch('http://127.0.0.1:7244/ingest/94d7ab97-8dee-46bf-bec8-7b5e7a2d53ec',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useGameContentStore.ts:39',message:'mergeSkill called',data:{hasOverride:!!override,defaultSkillId:defaultSkill?.id,defaultSkillHasLearning:!!defaultSkill?.learning,timestamp:Date.now()},sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
  // #endregion
  if (!override) return defaultSkill;
  
  return {
    ...defaultSkill,
    ...override,
    bookInfo: override.bookInfo ? { ...defaultSkill.bookInfo, ...override.bookInfo } : defaultSkill.bookInfo,
    learning: override.learning ? {
      pages: override.learning.pages || defaultSkill.learning.pages,
      quiz: override.learning.quiz || defaultSkill.learning.quiz
    } : defaultSkill.learning
  };
}

function mergeBusiness(defaultBusiness: BusinessConfig, override?: Partial<BusinessConfig>): BusinessConfig {
  if (!override) return defaultBusiness;
  
  return {
    ...defaultBusiness,
    ...override,
    params: override.params ? { ...defaultBusiness.params, ...override.params } : defaultBusiness.params
  };
}

/**
 * Compute merged skills (internal helper)
 */
function computeSkills(overrides: ContentOverrides): SkillConfig[] {
  return DEFAULT_SKILLS.map(skill => 
    mergeSkill(skill, overrides.skills[skill.id])
  );
}

/**
 * Compute merged businesses (internal helper)
 */
function computeBusinesses(overrides: ContentOverrides): BusinessConfig[] {
  return DEFAULT_BUSINESSES.map(business => 
    mergeBusiness(business, overrides.businesses[business.id])
  );
}

/**
 * Create the Game Content Store with persistence.
 */
export const useGameContentStore = create<GameContentStore>()(
  persist(
    (set, get) => {
      const initialOverrides = {
        skills: {},
        businesses: {}
      };
      
      // Compute initial arrays once
      const initialSkills = computeSkills(initialOverrides);
      const initialBusinesses = computeBusinesses(initialOverrides);
      
      return {
        // Initial State
        overrides: initialOverrides,
        
        // Computed state - computed from overrides (memoized by Zustand)
        skills: initialSkills,
        businesses: initialBusinesses,

        /**
         * Internal: compute skills (used when overrides change)
         */
        _computeSkills: (): SkillConfig[] => {
          const { overrides } = get();
          return computeSkills(overrides);
        },

        /**
         * Internal: compute businesses (used when overrides change)
         */
        _computeBusinesses: (): BusinessConfig[] => {
          const { overrides } = get();
          return computeBusinesses(overrides);
        },

        /**
         * Get a specific skill by ID
         */
        getSkillById: (id: string): SkillConfig | undefined => {
          const skills = get().skills;
          return skills.find(s => s.id === id);
        },

        /**
         * Get a specific business by ID
         */
        getBusinessById: (id: string): BusinessConfig | undefined => {
          const businesses = get().businesses;
          return businesses.find(b => b.id === id);
        },

        /**
         * Update a skill (admin action)
         */
        updateSkill: (skillId: string, updates: Partial<SkillConfig>) => {
        set(state => {
          const newOverrides = {
            ...state.overrides,
            skills: {
              ...state.overrides.skills,
              [skillId]: {
                ...state.overrides.skills[skillId],
                ...updates
              }
            }
          };
          return {
            overrides: newOverrides,
            skills: computeSkills(newOverrides),
            businesses: computeBusinesses(newOverrides)
          };
        });
      },

        /**
         * Update a business (admin action)
         */
        updateBusiness: (businessId: string, updates: Partial<BusinessConfig>) => {
        set(state => {
          const newOverrides = {
            ...state.overrides,
            businesses: {
              ...state.overrides.businesses,
              [businessId]: {
                ...state.overrides.businesses[businessId],
                ...updates
              }
            }
          };
          return {
            overrides: newOverrides,
            skills: computeSkills(newOverrides),
            businesses: computeBusinesses(newOverrides)
          };
        });
      },

        /**
         * Reset all content to defaults (admin action)
         */
        resetContent: () => {
          const emptyOverrides = {
            skills: {},
            businesses: {}
          };
          set({
            overrides: emptyOverrides,
            skills: computeSkills(emptyOverrides),
            businesses: computeBusinesses(emptyOverrides)
          });
        }
      };
    },
    {
      name: "edu-tycoon-content-storage",
      storage: createJSONStorage(() => localStorage),
      // Recompute skills/businesses when loading from storage
      onRehydrateStorage: () => (state) => {
        if (state && state.overrides) {
          // Compute arrays from stored overrides
          const skills = computeSkills(state.overrides);
          const businesses = computeBusinesses(state.overrides);
          // Return new state with computed arrays
          return {
            ...state,
            skills,
            businesses
          };
        }
        return state;
      },
      // Only persist overrides, not computed arrays
      partialize: (state) => ({ overrides: state.overrides })
    }
  )
);


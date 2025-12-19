import type { BusinessConfig, SkillConfig } from "./types.js";

/**
 * Calculate the efficiency modifier (alpha) for a business based on player's skills.
 * 
 * Educational Mechanic:
 * - If a business requires certain skills and the player hasn't learned them,
 *   their efficiency is reduced based on the sum of penalty weights.
 * - Efficiency always stays at minimum 10% even if all skills are missing.
 * 
 * Algorithm:
 * 1. Start with 100% efficiency (1.0)
 * 2. For each required skill that the player hasn't unlocked:
 *    - Subtract that skill's penaltyWeight from efficiency
 * 3. Ensure efficiency never drops below 10% (0.1)
 * 
 * Example:
 * - Business requires "Financial Literacy" (0.3 penalty) and "Sales Psychology" (0.2 penalty)
 * - Player has no skills: efficiency = 1.0 - 0.3 - 0.2 = 0.5 (50%)
 * - Player learns Financial Literacy: efficiency = 1.0 - 0.2 = 0.8 (80%)
 * - Player learns both: efficiency = 1.0 (100%)
 * 
 * @param business - The business configuration containing required skills
 * @param unlockedSkills - Array of skill IDs the player has learned
 * @param allSkills - Complete array of all available skills (for looking up penalty weights)
 * @returns Efficiency multiplier between 0.1 and 1.0
 */
export function calculateEfficiency(
  business: BusinessConfig,
  unlockedSkills: string[],
  allSkills: SkillConfig[]
): number {
  let penaltySum = 0;
  
  // Iterate through all skills required by this business
  for (const requiredSkillId of business.reqSkills) {
    // Check if player has unlocked this skill
    if (!unlockedSkills.includes(requiredSkillId)) {
      // Skill is missing - find its penalty weight
      const skill = allSkills.find(s => s.id === requiredSkillId);
      
      if (skill) {
        penaltySum += skill.penaltyWeight;
      } else {
        // Skill referenced in business config but not found in SKILLS array
        console.warn(`Business ${business.id} requires unknown skill: ${requiredSkillId}`);
      }
    }
  }
  
  // Calculate final efficiency with minimum floor of 10%
  // Formula: α = max(0.1, 1.0 - penaltySum)
  const efficiency = 1.0 - penaltySum;
  return Math.max(0.1, efficiency);
}

/**
 * Helper function to get a list of missing skills for a business.
 * Useful for UI to show what skills would improve efficiency.
 * 
 * @param business - The business configuration
 * @param unlockedSkills - Array of skill IDs the player has learned
 * @returns Array of skill IDs that are required but not yet unlocked
 */
export function getMissingSkills(
  business: BusinessConfig,
  unlockedSkills: string[]
): string[] {
  return business.reqSkills.filter(
    skillId => !unlockedSkills.includes(skillId)
  );
}

/**
 * Calculate the potential efficiency gain from learning a specific skill.
 * Useful for UI to show the benefit of learning a skill.
 * 
 * @param skillId - The skill ID to evaluate
 * @param business - The business configuration
 * @param unlockedSkills - Array of skill IDs the player has learned
 * @param allSkills - Complete array of all available skills
 * @returns The efficiency increase (0.0 to 1.0) from learning this skill for this business
 */
export function calculateSkillBenefit(
  skillId: string,
  business: BusinessConfig,
  unlockedSkills: string[],
  allSkills: SkillConfig[]
): number {
  // Only calculate benefit if this skill is required and not yet unlocked
  if (!business.reqSkills.includes(skillId) || unlockedSkills.includes(skillId)) {
    return 0;
  }
  
  const skill = allSkills.find(s => s.id === skillId);
  if (!skill) {
    return 0;
  }
  
  // The benefit is the skill's penalty weight (which would be removed)
  return skill.penaltyWeight;
}


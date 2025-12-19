/**
 * Edu-Tycoon Game Engine Test Suite
 * 
 * This file validates all core mechanics of the headless game engine:
 * - State initialization
 * - Business purchase and upgrade
 * - Revenue generation (tick loop)
 * - Skill unlocking and efficiency improvements
 * - Decimal.js handling of large numbers
 * - Cost scaling with growth factor
 */

import Decimal from "decimal.js";
import { initLocalStoragePolyfill } from "./utils/localStorage.polyfill.js";

// Initialize localStorage for Node.js
initLocalStoragePolyfill();
import { useGameStore } from "./store/useGameStore.js";
import { BUSINESSES, SKILLS } from "./config/gameData.js";
import { getBusinessLogic } from "./core/logicRegistry.js";
import { calculateEfficiency } from "./core/efficiency.js";

// Color codes for terminal output
const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const BLUE = "\x1b[34m";
const RESET = "\x1b[0m";

function log(message: string, color: string = RESET) {
  console.log(`${color}${message}${RESET}`);
}

function assert(condition: boolean, message: string) {
  if (condition) {
    log(`✓ ${message}`, GREEN);
  } else {
    log(`✗ ${message}`, RED);
    throw new Error(`Assertion failed: ${message}`);
  }
}

function assertApprox(actual: number, expected: number, message: string, epsilon: number = 0.0001) {
  const condition = Math.abs(actual - expected) < epsilon;
  if (condition) {
    log(`✓ ${message}`, GREEN);
  } else {
    log(`✗ ${message} (expected ${expected}, got ${actual})`, RED);
    throw new Error(`Assertion failed: ${message}`);
  }
}

function separator() {
  log("\n" + "=".repeat(70) + "\n", BLUE);
}

// Main test runner
async function runTests() {
  log("\n🎮 Edu-Tycoon Game Engine Test Suite\n", YELLOW);
  
  try {
    // Clear any existing state
    localStorage.clear();
    
    separator();
    testInitialization();
    
    separator();
    testBusinessLogic();
    
    separator();
    testEfficiencyCalculation();
    
    separator();
    testBuyingAndUpgrading();
    
    separator();
    testTickGeneration();
    
    separator();
    testSkillUnlocking();
    
    separator();
    testLargeNumbers();
    
    separator();
    testPersistence();
    
    separator();
    log("\n🎉 All tests passed! The Edu-Tycoon engine is ready.\n", GREEN);
    
  } catch (error) {
    log(`\n❌ Test suite failed: ${error}\n`, RED);
    process.exit(1);
  }
}

/**
 * Test 1: State Initialization
 */
function testInitialization() {
  log("Test 1: State Initialization", YELLOW);
  
  const store = useGameStore.getState();
  
  assert(
    store.money.equals(new Decimal(100)),
    "Initial money should be $100"
  );
  
  assert(
    store.unlockedSkills.length === 0,
    "Should start with no unlocked skills"
  );
  
  assert(
    Object.keys(store.businesses).length === BUSINESSES.length,
    `Should initialize ${BUSINESSES.length} business(es)`
  );
  
  const lemonadeState = store.businesses["biz_lemonade_stand"];
  assert(
    lemonadeState !== undefined,
    "Lemonade Stand should be in business state"
  );
  
  assert(
    lemonadeState?.level === 0,
    "Lemonade Stand should start at level 0"
  );
  
  assert(
    lemonadeState?.isUnlocked === false,
    "Lemonade Stand should not be unlocked initially"
  );
}

/**
 * Test 2: Business Logic Calculations
 */
function testBusinessLogic() {
  log("Test 2: Business Logic Calculations", YELLOW);
  
  const lemonadeConfig = BUSINESSES.find(b => b.id === "biz_lemonade_stand");
  assert(lemonadeConfig !== undefined, "Lemonade Stand config should exist");
  
  if (!lemonadeConfig) return;
  
  const logic = getBusinessLogic(lemonadeConfig);
  
  // Test upgrade cost at level 0 (initial purchase)
  const level0Cost = logic.calculateUpgradeCost(0);
  assert(
    level0Cost.equals(new Decimal(10)),
    `Level 0 -> 1 upgrade cost should be $10, got $${level0Cost.toString()}`
  );
  
  // Test upgrade cost at level 1
  const level1Cost = logic.calculateUpgradeCost(1);
  const expectedLevel1Cost = new Decimal(10).times(1.07);
  assert(
    level1Cost.equals(expectedLevel1Cost),
    `Level 1 -> 2 upgrade cost should be $${expectedLevel1Cost.toString()}, got $${level1Cost.toString()}`
  );
  
  // Test revenue at level 1
  const level1Revenue = logic.calculateRawRevenue(1);
  assert(
    level1Revenue.equals(new Decimal(1)),
    `Level 1 revenue should be $1/s, got $${level1Revenue.toString()}/s`
  );
  
  // Test revenue at level 5
  const level5Revenue = logic.calculateRawRevenue(5);
  assert(
    level5Revenue.equals(new Decimal(5)),
    `Level 5 revenue should be $5/s, got $${level5Revenue.toString()}/s`
  );
  
  // Test revenue at level 0 (not owned)
  const level0Revenue = logic.calculateRawRevenue(0);
  assert(
    level0Revenue.equals(new Decimal(0)),
    "Level 0 (not owned) should generate $0/s"
  );
}

/**
 * Test 3: Efficiency Calculation
 */
function testEfficiencyCalculation() {
  log("Test 3: Efficiency Calculation", YELLOW);
  
  const lemonadeConfig = BUSINESSES.find(b => b.id === "biz_lemonade_stand");
  if (!lemonadeConfig) return;
  
  // Test with no skills
  const noSkillsEfficiency = calculateEfficiency(lemonadeConfig, [], SKILLS);
  const expectedNoSkills = 0.5; // 50% (1.0 - 0.3 - 0.2)
  assertApprox(
    noSkillsEfficiency,
    expectedNoSkills,
    `Efficiency with no skills should be ${expectedNoSkills * 100}%`
  );
  
  // Test with Financial Literacy only
  const oneSkillEfficiency = calculateEfficiency(
    lemonadeConfig,
    ["skill_financial_literacy"],
    SKILLS
  );
  const expectedOneSkill = 0.8; // 80% (1.0 - 0.2)
  assertApprox(
    oneSkillEfficiency,
    expectedOneSkill,
    `Efficiency with Financial Literacy should be ${expectedOneSkill * 100}%`
  );
  
  // Test with both skills
  const allSkillsEfficiency = calculateEfficiency(
    lemonadeConfig,
    ["skill_financial_literacy", "skill_sales_psychology"],
    SKILLS
  );
  assertApprox(
    allSkillsEfficiency,
    1.0,
    `Efficiency with all skills should be 100%`
  );
  
  // Test minimum efficiency floor
  const mockBusiness = {
    ...lemonadeConfig,
    reqSkills: ["skill_financial_literacy", "skill_sales_psychology"]
  };
  const mockSkills = [
    { ...SKILLS[0]!, penaltyWeight: 0.6 },
    { ...SKILLS[1]!, penaltyWeight: 0.6 }
  ];
  const minEfficiency = calculateEfficiency(mockBusiness, [], mockSkills);
  assertApprox(
    minEfficiency,
    0.1,
    `Efficiency should never drop below 10%`
  );
}

/**
 * Test 4: Buying and Upgrading Businesses
 */
function testBuyingAndUpgrading() {
  log("Test 4: Buying and Upgrading Businesses", YELLOW);
  
  const store = useGameStore.getState();
  store.resetGame();
  
  const initialMoney = store.money;
  log(`  Initial money: $${initialMoney.toString()}`);
  
  // Buy Lemonade Stand (level 0 -> 1)
  const buySuccess = store.buyUpgrade("biz_lemonade_stand");
  assert(buySuccess, "Should successfully buy Lemonade Stand");
  
  const afterBuy = useGameStore.getState();
  const expectedMoney = new Decimal(100).minus(10);
  assert(
    afterBuy.money.equals(expectedMoney),
    `Money after purchase should be $${expectedMoney.toString()}, got $${afterBuy.money.toString()}`
  );
  
  const lemonadeState = afterBuy.businesses["biz_lemonade_stand"];
  assert(
    lemonadeState?.level === 1,
    "Lemonade Stand should be at level 1 after purchase"
  );
  
  assert(
    lemonadeState?.isUnlocked === true,
    "Lemonade Stand should be unlocked after purchase"
  );
  
  // Try to buy when insufficient funds
  const upgradeCost = store.getUpgradeCost("biz_lemonade_stand");
  log(`  Next upgrade cost: $${upgradeCost?.toString()}`);
  
  // Upgrade once more (should succeed since we have ~$90)
  const upgradeSuccess = store.buyUpgrade("biz_lemonade_stand");
  assert(upgradeSuccess, "Should successfully upgrade to level 2");
  
  const afterUpgrade = useGameStore.getState();
  assert(
    afterUpgrade.businesses["biz_lemonade_stand"]?.level === 2,
    "Lemonade Stand should be at level 2 after upgrade"
  );
}

/**
 * Test 5: Tick Revenue Generation
 */
function testTickGeneration() {
  log("Test 5: Tick Revenue Generation", YELLOW);
  
  const store = useGameStore.getState();
  store.resetGame();
  
  // Buy Lemonade Stand
  store.buyUpgrade("biz_lemonade_stand");
  
  const beforeTick = useGameStore.getState();
  const moneyBefore = beforeTick.money;
  log(`  Money before tick: $${moneyBefore.toString()}`);
  
  // Run one tick (1 second)
  store.tick(1);
  
  const afterTick = useGameStore.getState();
  const moneyAfter = afterTick.money;
  log(`  Money after tick: $${moneyAfter.toString()}`);
  
  // Level 1, no skills: 1 * 1 * 0.5 = $0.50/s
  const expectedRevenue = new Decimal(1).times(0.5);
  const actualRevenue = moneyAfter.minus(moneyBefore);
  
  assert(
    actualRevenue.equals(expectedRevenue),
    `Should generate $${expectedRevenue.toString()} per tick, got $${actualRevenue.toString()}`
  );
  
  // Test multiple ticks
  const before10Ticks = afterTick.money;
  store.tick(10); // 10 seconds
  const after10Ticks = useGameStore.getState().money;
  const revenue10Ticks = after10Ticks.minus(before10Ticks);
  const expected10Ticks = expectedRevenue.times(10);
  
  assert(
    revenue10Ticks.equals(expected10Ticks),
    `10 ticks should generate $${expected10Ticks.toString()}, got $${revenue10Ticks.toString()}`
  );
}

/**
 * Test 6: Skill Unlocking and Efficiency Improvement
 */
function testSkillUnlocking() {
  log("Test 6: Skill Unlocking and Efficiency Improvement", YELLOW);
  
  const store = useGameStore.getState();
  store.resetGame();
  
  // Buy Lemonade Stand
  store.buyUpgrade("biz_lemonade_stand");
  
  // Check initial efficiency (50% with no skills)
  const initialEfficiency = store.getEfficiency("biz_lemonade_stand");
  assert(
    initialEfficiency === 0.5,
    `Initial efficiency should be 50%, got ${(initialEfficiency ?? 0) * 100}%`
  );
  
  // Unlock Financial Literacy
  const unlockSuccess1 = store.unlockSkill("skill_financial_literacy");
  assert(unlockSuccess1, "Should successfully unlock Financial Literacy");
  
  const afterSkill1 = useGameStore.getState();
  assert(
    afterSkill1.unlockedSkills.includes("skill_financial_literacy"),
    "Financial Literacy should be in unlocked skills"
  );
  
  const efficiency1 = store.getEfficiency("biz_lemonade_stand");
  assert(
    efficiency1 === 0.8,
    `Efficiency with 1 skill should be 80%, got ${(efficiency1 ?? 0) * 100}%`
  );
  
  // Unlock Sales Psychology
  const unlockSuccess2 = store.unlockSkill("skill_sales_psychology");
  assert(unlockSuccess2, "Should successfully unlock Sales Psychology");
  
  const efficiency2 = store.getEfficiency("biz_lemonade_stand");
  assert(
    efficiency2 === 1.0,
    `Efficiency with all skills should be 100%, got ${(efficiency2 ?? 0) * 100}%`
  );
  
  // Test that revenue improved
  const moneyBefore = useGameStore.getState().money;
  store.tick(1);
  const moneyAfter = useGameStore.getState().money;
  const revenue = moneyAfter.minus(moneyBefore);
  
  // Level 1, all skills: 1 * 1 * 1.0 = $1.00/s
  const expectedRevenue = new Decimal(1);
  assert(
    revenue.equals(expectedRevenue),
    `Revenue with all skills should be $${expectedRevenue.toString()}/s, got $${revenue.toString()}/s`
  );
  
  // Try to unlock same skill again (should fail gracefully)
  const duplicateUnlock = store.unlockSkill("skill_financial_literacy");
  assert(
    !duplicateUnlock,
    "Should not be able to unlock the same skill twice"
  );
}

/**
 * Test 7: Large Number Handling
 */
function testLargeNumbers() {
  log("Test 7: Large Number Handling with Decimal.js", YELLOW);
  
  // Test arithmetic with very large numbers (> $10^15)
  const largeNumber = new Decimal("1000000000000000"); // $1 quadrillion
  const addition = largeNumber.plus(1);
  
  assert(
    addition.equals(new Decimal("1000000000000001")),
    "Decimal.js should handle large number addition precisely"
  );
  
  // Test exponential growth (simulating many upgrades)
  const baseCost = new Decimal(10);
  const growthFactor = new Decimal(1.07);
  const level100Cost = baseCost.times(growthFactor.pow(100));
  
  log(`  Cost at level 100: $${level100Cost.toFixed(2)}`);
  assert(
    level100Cost.greaterThan(new Decimal(1000)),
    "Cost should grow exponentially with levels"
  );
  
  // Test that Decimal maintains precision
  const precise1 = new Decimal("0.1");
  const precise2 = new Decimal("0.2");
  const preciseSum = precise1.plus(precise2);
  
  assert(
    preciseSum.equals(new Decimal("0.3")),
    "Decimal.js should avoid floating-point errors (0.1 + 0.2 = 0.3)"
  );
}

/**
 * Test 8: localStorage Persistence
 */
function testPersistence() {
  log("Test 8: localStorage Persistence", YELLOW);
  
  const store = useGameStore.getState();
  store.resetGame();
  
  // Make some changes
  store.buyUpgrade("biz_lemonade_stand");
  store.unlockSkill("skill_financial_literacy");
  store.tick(5);
  
  const beforeReload = useGameStore.getState();
  const moneyBefore = beforeReload.money.toString();
  const level = beforeReload.businesses["biz_lemonade_stand"]?.level;
  const skills = [...beforeReload.unlockedSkills];
  
  log(`  State before reload: Money=$${moneyBefore}, Level=${level}, Skills=${skills.length}`);
  
  // Simulate page reload by checking localStorage directly
  const stored = localStorage.getItem("edu-tycoon-game-storage");
  assert(
    stored !== null,
    "Game state should be saved to localStorage"
  );
  
  if (stored) {
    const parsed = JSON.parse(stored);
    assert(
      parsed.state.money !== undefined,
      "Stored state should contain money (as string)"
    );
    
    assert(
      typeof parsed.state.money === "string",
      "Money should be stored as string for Decimal serialization"
    );
    
    // Verify we can reconstruct the Decimal
    const reconstructed = new Decimal(parsed.state.money);
    assert(
      reconstructed.equals(new Decimal(moneyBefore)),
      "Should be able to reconstruct Decimal from stored string"
    );
    
    log(`  ✓ Persistence verified: State correctly serialized and can be restored`);
  }
}

// Run the test suite
runTests().catch(console.error);


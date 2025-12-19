# Edu-Tycoon Engine Architecture

## System Overview

The Edu-Tycoon engine follows a layered architecture that strictly separates concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                      CONTENT LAYER                          │
│  (Static Configuration - Data-Driven)                       │
│                                                             │
│  gameData.ts: SKILLS[] + BUSINESSES[]                       │
│  - Define skills with penalty weights                       │
│  - Define businesses with logic type & params               │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  │ read by
                  ▼
┌─────────────────────────────────────────────────────────────┐
│                       LOGIC LAYER                           │
│  (Pure Functions - No State)                                │
│                                                             │
│  ┌──────────────────┐       ┌─────────────────────┐        │
│  │ logicRegistry.ts │       │   efficiency.ts      │        │
│  │                  │       │                      │        │
│  │ getBusinessLogic()│      │ calculateEfficiency()│        │
│  │    Factory        │       │   Skill Modifier    │        │
│  │       ↓           │       │                      │        │
│  │ LinearSimpleLogic │       │   α = max(0.1,      │        │
│  │  - upgradeCost()  │       │       1.0 - Σpenalty)│       │
│  │  - rawRevenue()   │       │                      │        │
│  └──────────────────┘       └─────────────────────┘        │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  │ used by
                  ▼
┌─────────────────────────────────────────────────────────────┐
│                      STATE LAYER                            │
│  (Zustand Store - The "Brain")                              │
│                                                             │
│  useGameStore.ts                                            │
│  ┌─────────────────────────────────────────────────┐       │
│  │ State:                                          │       │
│  │  - money: Decimal                               │       │
│  │  - businesses: Record<id, {level, isUnlocked}> │       │
│  │  - unlockedSkills: string[]                     │       │
│  └─────────────────────────────────────────────────┘       │
│  ┌─────────────────────────────────────────────────┐       │
│  │ Actions:                                        │       │
│  │  - tick(deltaTime)       [Game Loop]           │       │
│  │  - buyUpgrade(id)        [Purchase/Upgrade]    │       │
│  │  - unlockSkill(id)       [Learn Skill]         │       │
│  └─────────────────────────────────────────────────┘       │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  │ persists to
                  ▼
┌─────────────────────────────────────────────────────────────┐
│                   PERSISTENCE LAYER                         │
│  (localStorage with Custom Serialization)                   │
│                                                             │
│  customStorage adapter:                                     │
│  - Decimal → String (on save)                               │
│  - String → Decimal (on load)                               │
└─────────────────────────────────────────────────────────────┘
```

---

## Data Flow: The Game Loop

This diagram shows what happens during each `tick()`:

```
START tick(deltaTime = 1.0)
  │
  ├─► For each business in state.businesses:
  │     │
  │     ├─► Is it unlocked? (level > 0)
  │     │     │
  │     │     └─► YES → Continue
  │     │           │
  │     │           ├─► 1. Get BusinessConfig from gameData
  │     │           │
  │     │           ├─► 2. Get BusinessLogic from logicRegistry
  │     │           │         │
  │     │           │         └─► rawRevenue = logic.calculateRawRevenue(level)
  │     │           │             Example: level=1 → $1/s
  │     │           │
  │     │           ├─► 3. Calculate efficiency from skill system
  │     │           │         │
  │     │           │         └─► α = calculateEfficiency(business, unlockedSkills)
  │     │           │             Example: No skills → 0.5 (50%)
  │     │           │
  │     │           ├─► 4. Compute final revenue
  │     │           │         │
  │     │           │         └─► finalRevenue = rawRevenue × α × deltaTime
  │     │           │             Example: $1 × 0.5 × 1.0 = $0.50
  │     │           │
  │     │           └─► 5. Add to total revenue
  │     │
  │     └─► Next business...
  │
  └─► Update state:
        state.money = state.money + totalRevenue
        state.lastSaveTime = Date.now()
```

---

## Data Flow: Buying an Upgrade

```
User calls: buyUpgrade("biz_lemonade_stand")
  │
  ├─► 1. Validate business exists
  │     └─► Find in BUSINESSES config
  │
  ├─► 2. Get current state
  │     └─► businesses["biz_lemonade_stand"] → {level: 0, isUnlocked: false}
  │
  ├─► 3. Calculate upgrade cost
  │     └─► logic.calculateUpgradeCost(currentLevel)
  │          └─► For level 0→1: baseCost × growthFactor^0 = $10
  │
  ├─► 4. Check if player can afford it
  │     └─► state.money >= upgradeCost?
  │          ├─► NO → Return false (insufficient funds)
  │          └─► YES → Continue
  │
  ├─► 5. Update state
  │     ├─► money = money - upgradeCost
  │     ├─► businesses[id].level += 1
  │     └─► businesses[id].isUnlocked = true
  │
  └─► 6. Save to localStorage (via persist middleware)
        └─► Decimal serialized to string
```

---

## Data Flow: Unlocking a Skill

```
User calls: unlockSkill("skill_financial_literacy")
  │
  ├─► 1. Validate skill exists
  │     └─► Find in SKILLS config
  │
  ├─► 2. Check if already unlocked
  │     └─► Is skillId in state.unlockedSkills[]?
  │          ├─► YES → Return false (already learned)
  │          └─► NO → Continue
  │
  ├─► 3. Update state
  │     └─► unlockedSkills.push(skillId)
  │
  ├─► 4. Effect on businesses
  │     └─► For each business that requires this skill:
  │           └─► Efficiency automatically improves on next tick()
  │                └─► Revenue increases without any code changes!
  │
  └─► 5. Save to localStorage
```

---

## The Factory Pattern (Logic Registry)

This is the key to extensibility:

```
                  ┌──────────────────┐
                  │ BusinessConfig   │
                  │ {                │
                  │   logicType: "X" │
                  │   params: {...}  │
                  │ }                │
                  └────────┬─────────┘
                           │
                           │ passed to
                           ▼
                  ┌──────────────────┐
                  │ getBusinessLogic()│
                  │   (Factory)       │
                  └────────┬─────────┘
                           │
                ┌──────────┴──────────┐
                │                     │
       case "LINEAR_SIMPLE"   case "BANKING" (future)
                │                     │
                ▼                     ▼
    ┌────────────────────┐   ┌────────────────────┐
    │ LinearSimpleLogic  │   │   BankingLogic     │
    │ implements:        │   │   implements:      │
    │  calculateCost()   │   │    calculateCost() │
    │  calculateRevenue()│   │    calculateRevenue()│
    └────────────────────┘   └────────────────────┘
```

**To add a new business model:**
1. Add new logic type to the `LogicType` union
2. Create a class implementing `BusinessLogic` interface
3. Add a case to the factory `switch` statement
4. Done! All existing code continues to work.

---

## The Efficiency System

```
Business: Lemonade Stand
Required Skills: ["skill_financial_literacy", "skill_sales_psychology"]

Player's Skills: []
  │
  └─► calculateEfficiency()
        │
        ├─► Check skill_financial_literacy: ❌ Missing → penalty = 0.3
        ├─► Check skill_sales_psychology: ❌ Missing → penalty = 0.2
        │
        └─► α = max(0.1, 1.0 - 0.3 - 0.2) = 0.5 (50% efficiency)


Player's Skills: ["skill_financial_literacy"]
  │
  └─► calculateEfficiency()
        │
        ├─► Check skill_financial_literacy: ✅ Have it → penalty = 0.0
        ├─► Check skill_sales_psychology: ❌ Missing → penalty = 0.2
        │
        └─► α = max(0.1, 1.0 - 0.2) = 0.8 (80% efficiency)


Player's Skills: ["skill_financial_literacy", "skill_sales_psychology"]
  │
  └─► calculateEfficiency()
        │
        ├─► Check skill_financial_literacy: ✅ Have it → penalty = 0.0
        ├─► Check skill_sales_psychology: ✅ Have it → penalty = 0.0
        │
        └─► α = max(0.1, 1.0 - 0.0) = 1.0 (100% efficiency)
```

---

## Decimal.js Integration

All monetary values use `Decimal` to avoid floating-point errors:

```
Traditional JavaScript:
  0.1 + 0.2 = 0.30000000000000004 ❌

With Decimal.js:
  new Decimal("0.1").plus("0.2") = 0.3 ✓

Large Numbers:
  JavaScript: 1e15 + 1 = 1000000000000000 (loses precision)
  Decimal.js: new Decimal("1e15").plus(1) = 1000000000000001 ✓
```

**Storage Challenge:**
- Decimal objects can't be JSON.stringify()'d directly
- **Solution**: Custom storage adapter
  - Save: `money.toString()` → `"123.45"`
  - Load: `new Decimal("123.45")` → Decimal object

---

## Type Safety Flow

TypeScript strict mode catches errors at compile time:

```typescript
// ✓ Correct: Type-safe access
const business = BUSINESSES.find(b => b.id === "biz_lemonade_stand");
if (business) {
  const logic = getBusinessLogic(business);
  const cost = logic.calculateUpgradeCost(1);
  // cost is Decimal, not number
}

// ✗ Wrong: Caught by TypeScript
const cost: number = logic.calculateUpgradeCost(1);
// Error: Type 'Decimal' is not assignable to type 'number'

// ✗ Wrong: Caught by TypeScript
const business = BUSINESSES[0]; // Could be undefined!
business.params.baseCost; // Error: Object is possibly undefined
```

---

## Modularity Example

Want to add a Coffee Shop? Just edit `gameData.ts`:

```typescript
// BEFORE: 1 business
export const BUSINESSES = [
  { id: "biz_lemonade_stand", ... }
];

// AFTER: 2 businesses (no code changes needed!)
export const BUSINESSES = [
  { id: "biz_lemonade_stand", ... },
  { 
    id: "biz_coffee_shop",
    name: "Coffee Shop",
    logicType: "LINEAR_SIMPLE",  // Reuse existing formula
    params: { 
      baseCost: 50, 
      baseRevenue: 3, 
      growthFactor: 1.10 
    },
    reqSkills: ["skill_financial_literacy"]
  }
];
```

The store automatically:
- Initializes state for the new business
- Calculates costs/revenue using the logic registry
- Applies skill modifiers
- Persists progress

**Zero code changes required!**

---

## Extension Points

The architecture is designed for easy extension:

### 1. New Business Logic Types
```typescript
class BankingLogic implements BusinessLogic {
  // Compound interest formula
  // Non-linear cost scaling
  // Risk/reward mechanics
}
```

### 2. New Game Mechanics
```typescript
// Add to GameState:
interface GameState {
  money: Decimal;
  businesses: Record<string, BusinessState>;
  unlockedSkills: string[];
  
  // NEW:
  prestige: number;
  achievements: string[];
  events: GameEvent[];
}
```

### 3. Multiplayer
```typescript
// Change persistence:
const storage = createFirebaseStorage();
// Now state syncs across players
```

### 4. Real-Time UI
```typescript
// React component automatically updates:
function Wallet() {
  const money = useGameStore(state => state.money);
  return <div>${money.toString()}</div>;
}
```

---

## Why This Architecture?

1. **Separation of Concerns**: Content, logic, and state are independent
2. **Testability**: Pure functions are easy to test
3. **Extensibility**: Factory pattern enables plugin-style additions
4. **Type Safety**: TypeScript catches errors before runtime
5. **Performance**: Zustand provides efficient state updates
6. **Precision**: Decimal.js handles financial math correctly
7. **Persistence**: Auto-save without manual code
8. **Framework-Agnostic**: Works with React, Vue, Svelte, vanilla JS

---

**This architecture enables a game that can grow from 1 business to 100+ businesses without refactoring core code.**


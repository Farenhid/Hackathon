# 🚀 Quick Start Guide

Get the Edu-Tycoon engine running in 3 minutes!

## Step 1: Install Dependencies

```bash
npm install
```

This installs:
- TypeScript (compiler)
- Zustand (state management)
- decimal.js (precision math)
- tsx (test runner)

## Step 2: Run the Test Suite

```bash
npm test
```

You should see output like:

```
🎮 Edu-Tycoon Game Engine Test Suite

======================================================================

Test 1: State Initialization
✓ Initial money should be $100
✓ Should start with no unlocked skills
✓ Should initialize 1 business(es)
✓ Lemonade Stand should be in business state
✓ Lemonade Stand should start at level 0
✓ Lemonade Stand should not be unlocked initially

======================================================================

Test 2: Business Logic Calculations
...

🎉 All tests passed! The Edu-Tycoon engine is ready.
```

## Step 3: Try the Engine

Create a file `demo.ts`:

```typescript
import { useGameStore } from './src/store/useGameStore.js';

// Get the store
const store = useGameStore.getState();

console.log(`Starting Money: $${store.money.toString()}`);

// Buy the Lemonade Stand
store.buyUpgrade("biz_lemonade_stand");
console.log(`After buying Lemonade Stand: $${store.money.toString()}`);

// Check efficiency (should be 50% without skills)
const efficiency = store.getEfficiency("biz_lemonade_stand");
console.log(`Efficiency: ${(efficiency ?? 0) * 100}%`);

// Run the game for 5 seconds
for (let i = 0; i < 5; i++) {
  store.tick(1);
  console.log(`Tick ${i + 1}: $${store.money.toString()}`);
}

// Learn a skill
store.unlockSkill("skill_financial_literacy");
console.log(`\nLearned Financial Literacy!`);
console.log(`New Efficiency: ${(store.getEfficiency("biz_lemonade_stand") ?? 0) * 100}%`);

// Run for 5 more seconds (should earn more now)
for (let i = 0; i < 5; i++) {
  store.tick(1);
  console.log(`Tick ${i + 6}: $${store.money.toString()}`);
}
```

Run it:

```bash
npx tsx demo.ts
```

## What's Next?

### Add Your Own Business

Edit `src/config/gameData.ts`:

```typescript
export const BUSINESSES: BusinessConfig[] = [
  // ... existing Lemonade Stand ...
  {
    id: "biz_coffee_shop",
    name: "Coffee Shop",
    description: "Serve premium coffee to early risers",
    reqSkills: ["skill_financial_literacy"],
    logicType: "LINEAR_SIMPLE",
    params: {
      baseCost: 50,
      baseRevenue: 3,
      growthFactor: 1.10
    }
  }
];
```

That's it! The engine will automatically detect and use it.

### Build a UI

The engine is **headless**, so you can plug in any UI framework:

- **React**: Use `useGameStore` as a Zustand hook
- **Vue**: Import and subscribe to store updates
- **Vanilla JS**: Call store methods directly
- **CLI**: Build a terminal interface with Ink or Blessed

Example React component:

```tsx
import { useGameStore } from 'edu-tycoon-engine';

function Wallet() {
  const money = useGameStore(state => state.money);
  return <div>Money: ${money.toString()}</div>;
}

function BuyButton({ businessId }: { businessId: string }) {
  const buyUpgrade = useGameStore(state => state.buyUpgrade);
  const cost = useGameStore(state => state.getUpgradeCost(businessId));
  
  return (
    <button onClick={() => buyUpgrade(businessId)}>
      Buy/Upgrade (${cost?.toString()})
    </button>
  );
}
```

### Start the Game Loop

In your UI, start a timer:

```typescript
// Run tick every second
setInterval(() => {
  useGameStore.getState().tick(1);
}, 1000);
```

## Troubleshooting

### "Cannot find module" errors

Make sure you have `.js` extensions in your imports:

```typescript
// ✅ Correct
import { useGameStore } from './store/useGameStore.js';

// ❌ Wrong
import { useGameStore } from './store/useGameStore';
```

### TypeScript errors

Run the build to check for issues:

```bash
npm run build
```

### localStorage not defined (Node.js)

The engine uses `localStorage` for persistence. In Node.js tests, you may need to mock it:

```typescript
global.localStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {},
  length: 0,
  key: () => null
};
```

## 🎓 Learn More

- Read the full [README.md](README.md) for architecture details
- Check [src/test.ts](src/test.ts) for usage examples
- Browse [src/config/gameData.ts](src/config/gameData.ts) to see content structure

## 💡 Tips

1. **Start Simple**: The Lemonade Stand teaches the basics
2. **Learn Skills Early**: They dramatically boost revenue
3. **Reinvest Profits**: Compound growth is key
4. **Check Efficiency**: Always know what skills you're missing

---

Happy building! 🚀


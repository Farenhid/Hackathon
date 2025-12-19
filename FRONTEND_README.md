# Edu-Tycoon Frontend

Beautiful mobile-first UI for the Edu-Tycoon game engine.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

This installs:
- React 18 + React DOM
- Vite (build tool)
- Tailwind CSS (styling)
- Lucide React (icons)
- TypeScript + types

### 2. Run Development Server

```bash
npm run dev
```

The app will open at `http://localhost:3000`

### 3. Build for Production

```bash
npm run build
```

Output will be in `dist/` folder.

### 4. Preview Production Build

```bash
npm run preview
```

## 📱 Features

### Screens

1. **Dashboard** - Overview of game stats and quick actions
2. **Businesses** - Buy and upgrade businesses to generate revenue
3. **Skills** - Learn skills to boost business efficiency
4. **Profile** - View stats and manage game settings

### UI Components

- **BalanceCard** - Displays current money (updates every minute)
- **BusinessCard** - Shows business info, revenue, and upgrade options
- **SkillCard** - Displays skill information and learning status
- **Navigation** - Bottom tab navigation for mobile-first design

### Game Mechanics

- ✅ Game loop runs every second (invisible GameLoop component)
- ✅ Balance display updates once per minute
- ✅ Buy/upgrade businesses with real-time cost calculation
- ✅ Skill-based efficiency system with visual progress bars
- ✅ Persistent state via localStorage

## 🎨 Design System

### Colors

- **Primary**: Blue (#3b82f6)
- **Success**: Emerald (#10b981)
- **Warning**: Amber (#f59e0b)
- **Error**: Red (#ef4444)

### Typography

- **Font**: Inter (system-ui fallback)
- **Sizes**: 12px (xs) to 60px (6xl)

### Components

All components use Tailwind CSS with custom design tokens defined in:
- `tailwind.config.js` - Custom theme extensions
- `src/styles/globals.css` - CSS variables
- `src/styles/animations.css` - Custom animations and utilities

## 📁 Project Structure

```
src/
├── App.tsx                     # Main app with tab routing
├── main.tsx                    # React entry point
├── components/
│   ├── layout/
│   │   ├── BottomNav.tsx       # Bottom tab navigation
│   │   ├── Header.tsx          # Page header
│   │   └── PageContainer.tsx   # Page wrapper
│   ├── ui/
│   │   ├── BalanceCard.tsx     # Money display
│   │   ├── Button.tsx          # Reusable button
│   │   ├── Card.tsx            # Card container
│   │   ├── Badge.tsx           # Status badges
│   │   └── ProgressBar.tsx     # Efficiency bar
│   ├── business/
│   │   └── BusinessCard.tsx    # Business display
│   ├── skills/
│   │   └── SkillCard.tsx       # Skill display
│   ├── profile/
│   │   └── StatTile.tsx        # Stat display
│   └── GameLoop.tsx            # Game tick runner
├── screens/
│   ├── Dashboard.tsx           # Home screen
│   ├── Businesses.tsx          # Businesses list
│   ├── Skills.tsx              # Skills list
│   └── Profile.tsx             # Profile & stats
├── styles/
│   ├── globals.css             # Global styles
│   └── animations.css          # Animations
├── core/                       # Game engine (unchanged)
├── config/                     # Game data (unchanged)
└── store/                      # Zustand store (unchanged)
```

## 🎮 How It Works

### Game Loop

The `GameLoop` component runs `tick(1)` every second, which:
1. Calculates revenue from all businesses
2. Applies efficiency modifiers based on skills
3. Updates the player's balance
4. Auto-saves to localStorage

### Balance Display

The `BalanceCard` component:
- Reads from Zustand store
- Updates display every 60 seconds
- Formats large numbers (K, M notation)

### State Management

All game state is managed by Zustand:
- Single source of truth
- Persistent via localStorage
- Reactive updates for UI

### Efficiency System

Businesses require skills for 100% efficiency:
- Missing skills = reduced revenue
- Visual progress bars show current efficiency
- Educational feedback encourages learning

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test-engine` - Run game engine tests

### Adding New Content

**Add a Business:**
Edit `src/config/gameData.ts`:
```typescript
{
  id: "biz_coffee_shop",
  name: "Coffee Shop",
  description: "...",
  logicType: "LINEAR_SIMPLE",
  params: { baseCost: 50, baseRevenue: 3, growthFactor: 1.10 },
  reqSkills: ["skill_financial_literacy"]
}
```

**Add a Skill:**
Edit `src/config/gameData.ts`:
```typescript
{
  id: "skill_new",
  name: "New Skill",
  bookInfo: { title: "...", author: "...", summary: "..." },
  penaltyWeight: 0.25
}
```

## 📱 Mobile Optimizations

- ✅ Touch-friendly buttons (44×44px minimum)
- ✅ No hover effects on mobile
- ✅ Active states with scale feedback
- ✅ Safe area insets for iOS
- ✅ Prevents text selection on buttons
- ✅ Prevents zoom on input focus
- ✅ Bottom navigation with safe spacing

## 🎨 Styling

Uses Tailwind CSS with custom configuration:
- Mobile-first approach
- Custom color palette
- Custom animations
- Responsive breakpoints

## 🐛 Troubleshooting

**Port 3000 is in use:**
```bash
# Vite will automatically try port 3001, 3002, etc.
```

**Build errors:**
```bash
# Clear cache and reinstall
rm -rf node_modules dist
npm install
npm run build
```

**State not persisting:**
```bash
# Check browser localStorage
# Open DevTools → Application → Local Storage
```

## 📚 Learn More

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Zustand](https://github.com/pmndrs/zustand)

---

**Status**: ✅ Complete and ready to run!

The frontend is fully functional and connects to the game engine. All screens, components, and features are implemented.


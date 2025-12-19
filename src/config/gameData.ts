import type { SkillConfig, BusinessConfig } from "../core/types.js";

/**
 * Static skill definitions for the game.
 * These represent educational content that players can learn.
 */
export const SKILLS: SkillConfig[] = [
  {
    id: "skill_financial_literacy",
    name: "Financial Literacy",
    bookInfo: {
      title: "The Intelligent Investor",
      author: "Benjamin Graham",
      summary: "Master the fundamentals of financial management, budgeting, and understanding profit margins. Essential for running any business efficiently."
    },
    penaltyWeight: 0.3, // 30% efficiency loss without this skill
    learning: {
      pages: [
        "Welcome to Financial Literacy! This skill teaches the fundamentals of managing money in business.",
        "Key Concept 1: Revenue vs Profit\n\nRevenue is the total money coming in, but profit is what remains after expenses. Understanding this distinction is crucial for business success.",
        "Key Concept 2: Cash Flow Management\n\nEven profitable businesses can fail if they run out of cash. Always monitor your cash reserves and plan for expenses.",
        "Key Concept 3: Cost-Benefit Analysis\n\nBefore any investment, calculate: Will the returns exceed the costs? This simple question guides smart financial decisions.",
        "Key Concept 4: Compound Growth\n\nSmall percentage improvements compound over time. A 7% growth rate means doubling every 10 years!",
        "Final Thoughts\n\nFinancial literacy isn't just about numbers—it's about making informed decisions that create long-term value. Ready to test your knowledge?"
      ],
      quiz: {
        questions: [
          {
            id: "q1_financial",
            prompt: "What is the key difference between revenue and profit?",
            options: [
              "Revenue is total income; profit is income minus expenses",
              "They are the same thing",
              "Profit is always higher than revenue"
            ],
            correctIndex: 0
          },
          {
            id: "q2_financial",
            prompt: "Why can a profitable business still fail?",
            options: [
              "If competitors lower their prices",
              "If it runs out of cash to pay immediate expenses",
              "If the owner takes a vacation"
            ],
            correctIndex: 1
          },
          {
            id: "q3_financial",
            prompt: "What does compound growth mean for your business?",
            options: [
              "Growth gets harder over time",
              "Small consistent improvements multiply over time",
              "You need to double your prices every year"
            ],
            correctIndex: 1
          }
        ]
      }
    }
  },
  {
    id: "skill_sales_psychology",
    name: "Sales Psychology",
    bookInfo: {
      title: "Influence: The Psychology of Persuasion",
      author: "Robert Cialdini",
      summary: "Learn the psychological principles behind customer behavior, persuasion techniques, and effective marketing strategies."
    },
    penaltyWeight: 0.2, // 20% efficiency loss without this skill
    learning: {
      pages: [
        "Welcome to Sales Psychology! Understanding customer behavior is the key to maximizing revenue.",
        "Principle 1: Social Proof\n\nPeople look to others when making decisions. Showing that others have bought and enjoyed your product increases trust and sales.",
        "Principle 2: Scarcity\n\nLimited availability creates urgency. When people fear missing out, they're more likely to act quickly.",
        "Principle 3: Reciprocity\n\nWhen you give something of value first (even something small), customers feel obligated to return the favor by purchasing.",
        "Principle 4: Authority\n\nCustomers trust experts. Demonstrating expertise or credentials significantly boosts persuasiveness.",
        "Application in Business\n\nThese principles aren't manipulation—they're about understanding real human psychology to serve customers better. Let's test your understanding!"
      ],
      quiz: {
        questions: [
          {
            id: "q1_sales",
            prompt: "What is the 'social proof' principle?",
            options: [
              "People buy what others are buying",
              "Customers need written proof of purchase",
              "Social media determines all sales"
            ],
            correctIndex: 0
          },
          {
            id: "q2_sales",
            prompt: "How does scarcity influence customer behavior?",
            options: [
              "It makes products cheaper",
              "It creates urgency and fear of missing out",
              "It reduces the quality of products"
            ],
            correctIndex: 1
          },
          {
            id: "q3_sales",
            prompt: "What is the reciprocity principle?",
            options: [
              "Customers should reciprocate by leaving reviews",
              "Giving value first encourages customers to give back",
              "Businesses must match competitor prices"
            ],
            correctIndex: 1
          }
        ]
      }
    }
  }
];

/**
 * Static business definitions for the game.
 * Each business uses a specific logic type and requires certain skills.
 */
export const BUSINESSES: BusinessConfig[] = [
  {
    id: "biz_lemonade_stand",
    name: "Lemonade Stand",
    description: "A classic summer business. Simple to start, but requires financial savvy and sales skills to maximize profits.",
    reqSkills: ["skill_financial_literacy", "skill_sales_psychology"],
    logicType: "LINEAR_SIMPLE",
    params: {
      baseCost: 10,        // First purchase costs $10
      baseRevenue: 1,      // Generates $1 per second at level 1
      growthFactor: 1.07   // Each upgrade costs 7% more than the previous
    }
  }
];

/**
 * Helper function to get a skill by ID.
 * Returns undefined if skill doesn't exist.
 */
export function getSkillById(id: string): SkillConfig | undefined {
  return SKILLS.find(skill => skill.id === id);
}

/**
 * Helper function to get a business by ID.
 * Returns undefined if business doesn't exist.
 */
export function getBusinessById(id: string): BusinessConfig | undefined {
  return BUSINESSES.find(business => business.id === id);
}


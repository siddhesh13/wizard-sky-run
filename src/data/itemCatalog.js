
const healthyItems = [
  { id: "water_bottle", name: "Water Bottle", points: 50 },
  { id: "fresh_apple", name: "Fresh Apple", points: 50 },
  { id: "broccoli", name: "Broccoli", points: 50 },
  { id: "almonds", name: "Almonds", points: 50 },
  { id: "coconut_water", name: "Coconut Water", points: 50 },
  { id: "football", name: "Football", points: 50 },
  { id: "dumbbell", name: "Dumbbell", points: 50 },
  { id: "toothbrush", name: "Toothbrush", points: 50 },
  { id: "sleep_pillow", name: "Sleep Pillow", points: 50 },
  { id: "radiant_sun", name: "Radiant Sun", points: 50 },
  { id: "healthy_cell", name: "Healthy Cell", points: 50 }
]

const unhealthyItems = [
  { id: "gutka_pouch", name: "Gutka", penalty: 75 },
  { id: "cigarette", name: "Cigarette", penalty: 75 },
  { id: "alcohol_bottle", name: "Alcohol", penalty: 75 },
  { id: "hookah", name: "Hookah", penalty: 75 },
  { id: "soda_can", name: "Soda", penalty: 75 },
  { id: "chips_packet", name: "Chips", penalty: 75 },
  { id: "fast_food", name: "Fast Food", penalty: 75 },
  { id: "energy_drink", name: "Energy Drink", penalty: 75 },
  { id: "late_night_screen", name: "Late Night Screen", penalty: 75 },
  { id: "cancer_cell", name: "Cancer Cell", penalty: 75 }
]

export const ITEM_CATALOG = [
  ...healthyItems.map(item => ({
    ...item,
    category: "healthy",
    asset: `/assets/items/healthy/${item.id}.svg`
  })),

  ...unhealthyItems.map(item => ({
    ...item,
    category: "unhealthy",
    asset: `/assets/items/unhealthy/${item.id}.svg`
  }))
]

export const GAME_CONFIG = {
  xpTarget: 1000,
  healthyItemXp: 50,
  unhealthyItemPenalty: 75,

  streakBonuses: {
    3: 30,
    5: 60,
    8: 100,
    10: 150
  },

  // Retained temporarily for compatibility with old game-state code.
  startingLives: 3,
  healthyTarget: 10,
  healthyPoints: 50
}

export function getRandomItem(category) {
  const availableItems = ITEM_CATALOG.filter(
    item => item.category === category
  )

  return availableItems[
    Math.floor(Math.random() * availableItems.length)
  ]
}

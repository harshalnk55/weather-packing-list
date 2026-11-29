export function getPackingItems(temp, condition) {
  const items = [];

  // 1. Basics 
  items.push("Phone charger", "Toothbrush", "Wallet", "ID / passport");

  // 2. Rules based on the weather condition
  const wetConditions = ["Rain", "Drizzle", "Thunderstorm"];

  if (wetConditions.includes(condition)) {
    items.push("Umbrella", "Rain jacket", "Waterproof shoes");
  }

  if (condition === "Snow") {
    items.push("Snow boots", "Waterproof jacket", "Gloves");
  }

  if (condition === "Clear" && temp >= 20) {
    items.push("Sunglasses", "Sunscreen", "Hat");
  }

  
  if (temp <= 0) {
    items.push("Heavy coat", "Thermal underwear", "Gloves", "Scarf", "Beanie");
  } else if (temp < 10) {
    items.push("Warm jacket", "Sweater", "Scarf");
  } else if (temp < 20) {
    items.push("Light jacket", "Long-sleeve tops");
  } else {
    items.push("T-shirts", "Shorts");
  }

  if (temp >= 30) {
    items.push("Water bottle", "Light breathable clothes");
  }

  // Remove duplicates
  return [...new Set(items)];
}
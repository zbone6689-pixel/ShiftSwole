// nutrition-engine.js
// What to eat today, by shift block. No logging: the plan is simply shown on Home.
// Built for losing fat while building muscle: protein first at every meal (about 30 to 40 g), vegetables, carbs around training.
// m = minutes after midnight when the meal is due (1440 and up means after midnight). null = no fixed time.
window.SS = window.SS || {};
SS.EAT_RULE = 'Protein first, about 30 to 40 g a meal. Half the plate is vegetables. No sugary drinks.';
SS.mealPlan = (type, weekend) => {
  const M = (m, when, what) => ({ m, when, what });
  if (weekend && type === 'D') return [
    M(240, '4:00 AM, before work', 'Shake and a banana, or oats with whey.'),
    M(600, 'About 10 AM, packed meal 1', '6 to 8 oz chicken or lean beef, rice, vegetables.'),
    M(840, 'About 2 PM, packed meal 2', 'Same again, or a turkey wrap with fruit. Shake on break.'),
    M(1185, '7:45 PM, after shift', 'Protein and vegetables. Go light on the carbs, bed is at 9.')
  ];
  if (weekend && type === 'M') return [
    M(900, '3:00 PM, before work', '3 eggs, oats, fruit.'),
    M(1380, 'About 11 PM, packed meal 1', '6 to 8 oz chicken or lean beef, vegetables, a small carb.'),
    M(1620, 'About 3 AM, packed meal 2', 'Turkey or tuna, vegetables, fruit. Shake on break.'),
    M(1890, '7:30 AM, after shift', 'Light: eggs, egg whites or a shake. Then bed.')
  ];
  switch (type) {
    case 'E': return [
      M(480, '8:00 AM, before lifting', '3 eggs, oats with berries.'),
      M(650, '10:45 AM, after lifting', 'Whey shake and a banana.'),
      M(750, '12:30 PM, before work', 'Big plate: 6 to 8 oz chicken or lean beef, rice or potato, 2 big handfuls of vegetables.'),
      M(1110, 'About 7 PM, on break', 'Greek yogurt or jerky, plus fruit. Pack it.'),
      M(1410, '11:30 PM, after shift', 'Light: cottage cheese or turkey, a few vegetables. Skip the heavy meal.')
    ];
    case 'D': return [
      M(240, '4:00 AM, before work', 'Shake and a banana, or oats with whey.'),
      M(540, 'About 9 AM, packed lunch', '6 to 8 oz chicken or lean protein, rice, vegetables. 40 g of protein or more.'),
      M(750, 'About 12:30 PM, snack', 'Greek yogurt or jerky.'),
      M(1050, '5:30 PM, after lifting', 'Dinner: 8 oz lean beef, fish or chicken, potato or rice, big vegetables.')
    ];
    case 'M': return [
      M(960, '4:00 PM, before lifting', '3 eggs, toast, fruit.'),
      M(1110, '6:30 PM, after lifting', 'Your biggest meal: 8 oz protein, rice or potato, vegetables.'),
      M(1500, 'About 1 AM, at work', 'Packed: chicken or turkey, vegetables, a small carb. Shake on break.'),
      M(1890, '7:30 AM, after shift', 'Light: eggs, egg whites or a shake. Then straight to bed.')
    ];
    case 'O': return [
      M(null, 'Breakfast', '3 eggs and oats, or Greek yogurt with fruit.'),
      M(null, 'Lunch', 'Chicken or lean beef bowl with rice and vegetables.'),
      M(null, 'After lifting', 'Whey shake and a banana.'),
      M(null, 'Dinner', 'Fish or lean meat, potato, big salad or vegetables.'),
      M(null, 'Prep', 'Cook 6 to 8 servings of protein for your next work block.')
    ];
    default: return [M(null, 'Every meal', 'Protein first, then vegetables, then carbs.')];
  }
};

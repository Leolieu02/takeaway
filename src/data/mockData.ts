import { Category, Dish, Campaign, DishSize, SpiceLevel, Customization, Drink } from '@/types';

export const categories: Category[] = [
  { id: 'appetizers', name: 'Forretter', description: 'Tradisjonelle thai forretter og småplukk', order: 1 },
  { id: 'soups', name: 'Supper', description: 'Varme og aromatiske thai supper', order: 2 },
  { id: 'salads', name: 'Salater', description: 'Friske og krydrede thai salater', order: 3 },
  { id: 'curries', name: 'Curryretter', description: 'Kremet curry med jasminris', order: 4 },
  { id: 'stir-fry', name: 'Wok-retter', description: 'Hurtigstekte retter i wok', order: 5 },
  { id: 'rice', name: 'Risretter', description: 'Aromatiske risretter og friterte ris', order: 6 },
  { id: 'noodles', name: 'Nudelretter', description: 'Klassiske thai nudelretter', order: 7 },
  { id: 'seafood', name: 'Sjømat', description: 'Fersk sjømat tilberedt på thai vis', order: 8 },
  { id: 'desserts', name: 'Desserter', description: 'Søte thai avslutninger', order: 9 },
  { id: 'drinks', name: 'Drikke', description: 'Drikke og thai specialiteter', order: 10 }
];

export const sizes: DishSize[] = [
  { id: 'small', name: 'Liten', priceModifier: -20 },
  { id: 'medium', name: 'Medium', priceModifier: 0 },
  { id: 'large', name: 'Stor', priceModifier: 30 }
];

export const spiceLevels: SpiceLevel[] = [
  { id: 'mild', name: 'Mild', level: 1 },
  { id: 'medium', name: 'Medium', level: 2 },
  { id: 'hot', name: 'Sterk', level: 3 },
  { id: 'very-hot', name: 'Veldig Sterk', level: 4 },
  { id: 'extreme', name: 'Ekstrem', level: 5 }
];

export const customizations: Customization[] = [
  { id: 'no-onions', name: 'Uten løk', type: 'remove', price: 0, category: 'vegetables' },
  { id: 'no-tomatoes', name: 'Uten tomat', type: 'remove', price: 0, category: 'vegetables' },
  { id: 'extra-cheese', name: 'Ekstra ost', type: 'add', price: 15, category: 'toppings' },
  { id: 'extra-meat', name: 'Ekstra kjøtt', type: 'add', price: 25, category: 'protein' },
  { id: 'extra-sauce', name: 'Ekstra saus', type: 'add', price: 10, category: 'sauce' },
  { id: 'extra-vegetables', name: 'Ekstra grønnsaker', type: 'add', price: 12, category: 'vegetables' }
];

export const drinks: Drink[] = [
  { id: 'cola-small', name: 'Cola', price: 25, size: 'Liten (0.33L)' },
  { id: 'cola-large', name: 'Cola', price: 35, size: 'Stor (0.5L)' },
  { id: 'water', name: 'Vann', price: 20, size: '0.5L' },
  { id: 'juice', name: 'Juice', price: 30, size: '0.33L' },
  { id: 'beer', name: 'Øl', price: 45, size: '0.5L' },
  { id: 'thai-tea', name: 'Thai Te', price: 35, size: '0.4L' },
  { id: 'coconut-water', name: 'Kokosvann', price: 40, size: '0.33L' }
];

// Convert drinks to DrinkOption format for Dish interface
export const drinkOptions = drinks.map(drink => ({
  id: drink.id,
  name: drink.name,
  price: drink.price
}));

export const dishes: Dish[] = [
  // APPETIZERS
  {
    id: 'spring-rolls',
    name: 'Vårrulla',
    description: 'Crispy spring rolls med grønnsaker og sweet chili saus',
    price: 89,
    image: '/images/spring-rolls.jpg',
    category: 'appetizers',
    allergens: ['gluten', 'soya'],
    sizes,
    customizations: customizations.filter(c => c.category === 'sauce'),
    drinkOptions,
    estimatedTime: 5,
    available: true
  },
  {
    id: 'chicken-satay',
    name: 'Kylling Satay',
    description: 'Grillet kylling på spyd med grønnsaker og peanøttsaus på siden',
    price: 119,
    image: '/images/chicken-satay.jpg',
    category: 'appetizers',
    allergens: ['peanuts', 'soya'],
    spiceLevels,
    customizations: customizations.filter(c => c.category === 'sauce'),
    drinkOptions,
    estimatedTime: 8,
    available: true
  },
  {
    id: 'thai-fish-cakes',
    name: 'Thai Fiskekaker',
    description: 'Krydrede fiskekaker med agurk relish',
    price: 5,
    image: '/images/thai-fish-cakes.jpg',
    category: 'appetizers',
    allergens: ['fish', 'soya'],
    spiceLevels,
    customizations: customizations.filter(c => c.category === 'sauce'),
    drinkOptions,
    estimatedTime: 6,
    available: true
  },
  {
    id: 'beef-jerky',
    name: 'Thai Beef Jerky',
    description: 'Marinert og tørket biff med tamarind saus',
    price: 129,
    image: '/images/beef-jerky.jpg',
    category: 'appetizers',
    allergens: ['soya'],
    spiceLevels,
    customizations: customizations.filter(c => c.category === 'sauce'),
    drinkOptions,
    estimatedTime: 3,
    available: true
  },

  // SOUPS
  {
    id: 'tom-yum',
    name: 'Tom Yum Suppe',
    description: 'Sur og sterk suppe med reker, sopp og lime',
    price: 149,
    image: '/images/tom-yum.jpg',
    category: 'soups',
    allergens: ['shellfish', 'fish'],
    sizes,
    spiceLevels,
    customizations: customizations.filter(c => c.category === 'vegetables' || c.category === 'protein'),
    drinkOptions,
    estimatedTime: 10,
    available: true
  },
  {
    id: 'tom-kha',
    name: 'Tom Kha Gai',
    description: 'Kremet kokossuppe med kylling og galangal',
    price: 139,
    image: '/images/tom-kha.jpg',
    category: 'soups',
    allergens: ['dairy'],
    sizes,
    spiceLevels: spiceLevels.slice(0, 3),
    customizations: customizations.filter(c => c.category === 'vegetables' || c.category === 'protein'),
    drinkOptions,
    estimatedTime: 12,
    available: true
  },
  {
    id: 'vegetable-soup',
    name: 'Grønnsakssuppe',
    description: 'Klar buljong med sesonggrønnsaker og tofu',
    price: 119,
    image: '/images/vegetable-soup.jpg',
    category: 'soups',
    allergens: ['soya'],
    sizes,
    spiceLevels: spiceLevels.slice(0, 2),
    customizations: customizations.filter(c => c.category === 'vegetables'),
    drinkOptions,
    estimatedTime: 8,
    available: true
  },

  // SALADS
  {
    id: 'som-tam',
    name: 'Som Tam',
    description: 'Krydret papayasalat med peanøtter og lime',
    price: 129,
    image: '/images/som-tam.jpg',
    category: 'salads',
    allergens: ['peanuts', 'fish'],
    spiceLevels,
    customizations: customizations.filter(c => c.category === 'vegetables'),
    drinkOptions,
    estimatedTime: 5,
    available: true
  },
  {
    id: 'larb-gai',
    name: 'Larb Gai',
    description: 'Krydret kyllingsalat med urter og ris',
    price: 149,
    image: '/images/larb-gai.jpg',
    category: 'salads',
    allergens: ['fish'],
    spiceLevels,
    customizations: customizations.filter(c => c.category === 'vegetables'),
    drinkOptions,
    estimatedTime: 6,
    available: true
  },
  {
    id: 'beef-salad',
    name: 'Thai Biffsalat',
    description: 'Grillet biff med krydrede urter og chili',
    price: 169,
    image: '/images/beef-salad.jpg',
    category: 'salads',
    allergens: ['fish'],
    spiceLevels,
    customizations: customizations.filter(c => c.category === 'vegetables'),
    drinkOptions,
    estimatedTime: 8,
    available: true
  },

  // CURRIES
  {
    id: 'green-curry',
    name: 'Grønn Curry',
    description: 'Kremet grønn curry med kylling og jasminris',
    price: 199,
    image: '/images/green-curry.jpg',
    category: 'curries',
    allergens: ['dairy'],
    sizes,
    spiceLevels,
    customizations,
    drinkOptions,
    estimatedTime: 15,
    available: true
  },
  {
    id: 'red-curry',
    name: 'Rød Curry',
    description: 'Kraftig rød curry med biff og bambusskudd',
    price: 219,
    image: '/images/red-curry.jpg',
    category: 'curries',
    allergens: ['dairy'],
    sizes,
    spiceLevels,
    customizations,
    drinkOptions,
    estimatedTime: 18,
    available: true
  },
  {
    id: 'massaman-beef',
    name: 'Massaman Biff',
    description: 'Mild curry med mørt storfekjøtt og poteter',
    price: 229,
    image: '/images/massaman-beef.jpg',
    category: 'curries',
    allergens: ['dairy', 'peanuts'],
    sizes,
    spiceLevels: spiceLevels.slice(0, 3),
    customizations,
    drinkOptions,
    estimatedTime: 20,
    available: true
  },
  {
    id: 'yellow-curry',
    name: 'Gul Curry',
    description: 'Mild gul curry med kylling og poteter',
    price: 189,
    image: '/images/yellow-curry.jpg',
    category: 'curries',
    allergens: ['dairy'],
    sizes,
    spiceLevels: spiceLevels.slice(0, 3),
    customizations,
    drinkOptions,
    estimatedTime: 16,
    available: true
  },

  // STIR-FRY
  {
    id: 'pad-krapow',
    name: 'Pad Krapow',
    description: 'Stekt kjøttdeig med basilikum og speilstekt egg',
    price: 169,
    image: '/images/pad-krapow.jpg',
    category: 'stir-fry',
    allergens: ['eggs', 'soya'],
    sizes,
    spiceLevels,
    customizations,
    drinkOptions,
    estimatedTime: 10,
    available: true
  },
  {
    id: 'cashew-chicken',
    name: 'Cashew Kylling',
    description: 'Stekt kylling med cashewnøtter og paprika',
    price: 179,
    image: '/images/cashew-chicken.jpg',
    category: 'stir-fry',
    allergens: ['nuts', 'soya'],
    sizes,
    spiceLevels: spiceLevels.slice(0, 3),
    customizations,
    drinkOptions,
    estimatedTime: 12,
    available: true
  },
  {
    id: 'sweet-sour-pork',
    name: 'Sweet & Sour Svinekjøtt',
    description: 'Stekt svinekjøtt med ananas og paprika',
    price: 159,
    image: '/images/sweet-sour-pork.jpg',
    category: 'stir-fry',
    allergens: ['soya'],
    sizes,
    spiceLevels: spiceLevels.slice(0, 2),
    customizations,
    drinkOptions,
    estimatedTime: 11,
    available: true
  },
  {
    id: 'beef-oyster-sauce',
    name: 'Biff i Østerssaus',
    description: 'Mørt biff med brokkoli i østerssaus',
    price: 189,
    image: '/images/beef-oyster-sauce.jpg',
    category: 'stir-fry',
    allergens: ['shellfish', 'soya'],
    sizes,
    spiceLevels: spiceLevels.slice(0, 2),
    customizations,
    drinkOptions,
    estimatedTime: 13,
    available: true
  },

  // RICE DISHES
  {
    id: 'thai-fried-rice',
    name: 'Thai Fritert Ris',
    description: 'Klassisk fritert ris med egg, løk og fiskesaus',
    price: 149,
    image: '/images/thai-fried-rice.jpg',
    category: 'rice',
    allergens: ['eggs', 'fish', 'soya'],
    sizes,
    spiceLevels: spiceLevels.slice(0, 3),
    customizations,
    drinkOptions,
    estimatedTime: 8,
    available: true
  },
  {
    id: 'pineapple-fried-rice',
    name: 'Ananas Fritert Ris',
    description: 'Eksotisk fritert ris med ananas, cashewnøtter og reker',
    price: 179,
    image: '/images/pineapple-fried-rice.jpg',
    category: 'rice',
    allergens: ['nuts', 'shellfish', 'eggs'],
    sizes,
    spiceLevels: spiceLevels.slice(0, 2),
    customizations,
    drinkOptions,
    estimatedTime: 10,
    available: true
  },
  {
    id: 'crab-fried-rice',
    name: 'Krabbe Fritert Ris',
    description: 'Luksuriøs fritert ris med fersk krabbekjøtt',
    price: 199,
    image: '/images/crab-fried-rice.jpg',
    category: 'rice',
    allergens: ['shellfish', 'eggs'],
    sizes,
    spiceLevels: spiceLevels.slice(0, 2),
    customizations,
    drinkOptions,
    estimatedTime: 12,
    available: true
  },
  {
    id: 'green-curry-rice',
    name: 'Grønn Curry Ris',
    description: 'Aromatisk jasminris kokt i grønn curry',
    price: 139,
    image: '/images/green-curry-rice.jpg',
    category: 'rice',
    allergens: ['dairy'],
    sizes,
    spiceLevels,
    customizations: customizations.filter(c => c.category === 'vegetables'),
    drinkOptions,
    estimatedTime: 9,
    available: true
  },

  // NOODLES
  {
    id: 'pad-thai',
    name: 'Pad Thai',
    description: 'Klassisk thai nudelrett med reker, egg og peanøtter',
    price: 189,
    image: '/images/pad-thai.jpg',
    category: 'noodles',
    allergens: ['gluten', 'eggs', 'shellfish', 'peanuts'],
    sizes,
    spiceLevels,
    customizations,
    drinkOptions,
    estimatedTime: 12,
    available: true
  },
  {
    id: 'pad-see-ew',
    name: 'Pad See Ew',
    description: 'Tykke risnudler med mørk soyasaus og kål',
    price: 169,
    image: '/images/pad-see-ew.jpg',
    category: 'noodles',
    allergens: ['soya', 'eggs'],
    sizes,
    spiceLevels: spiceLevels.slice(0, 2),
    customizations,
    drinkOptions,
    estimatedTime: 10,
    available: true
  },
  {
    id: 'drunken-noodles',
    name: 'Drunken Noodles',
    description: 'Krydrede tykke nudler med basilikum og chili',
    price: 179,
    image: '/images/drunken-noodles.jpg',
    category: 'noodles',
    allergens: ['soya'],
    sizes,
    spiceLevels,
    customizations,
    drinkOptions,
    estimatedTime: 11,
    available: true
  },

  // SEAFOOD
  {
    id: 'fish-chili-basil',
    name: 'Fisk med Chili og Basilikum',
    description: 'Stekt fisk med frisk chili og thai basilikum',
    price: 249,
    image: '/images/fish-chili-basil.jpg',
    category: 'seafood',
    allergens: ['fish', 'soya'],
    sizes,
    spiceLevels,
    customizations,
    drinkOptions,
    estimatedTime: 15,
    available: true
  },
  {
    id: 'garlic-prawns',
    name: 'Hvitløk Reker',
    description: 'Store reker stekt med hvitløk og pepper',
    price: 269,
    image: '/images/garlic-prawns.jpg',
    category: 'seafood',
    allergens: ['shellfish', 'soya'],
    sizes,
    spiceLevels: spiceLevels.slice(0, 3),
    customizations,
    drinkOptions,
    estimatedTime: 12,
    available: true
  },
  {
    id: 'steamed-fish',
    name: 'Dampet Fisk med Lime',
    description: 'Hele fisk dampet med lime, chili og koriander',
    price: 289,
    image: '/images/steamed-fish.jpg',
    category: 'seafood',
    allergens: ['fish'],
    spiceLevels,
    customizations: customizations.filter(c => c.category === 'sauce'),
    drinkOptions,
    estimatedTime: 18,
    available: true
  },

  // DESSERTS
  {
    id: 'mango-sticky-rice',
    name: 'Mango Sticky Rice',
    description: 'Søt kleberis med frisk mango og kokosmelk',
    price: 79,
    image: '/images/mango-sticky-rice.jpg',
    category: 'desserts',
    allergens: ['dairy'],
    customizations: customizations.filter(c => c.name === 'Ekstra saus'),
    estimatedTime: 3,
    available: true
  },
  {
    id: 'thai-ice-cream',
    name: 'Thai Is',
    description: 'Hjemmelaget is med kokosnøtt og lime',
    price: 69,
    image: '/images/thai-ice-cream.jpg',
    category: 'desserts',
    allergens: ['dairy'],
    estimatedTime: 2,
    available: true
  },
  {
    id: 'coconut-pudding',
    name: 'Kokospudding',
    description: 'Kremete kokospudding med palmesukker',
    price: 59,
    image: '/images/coconut-pudding.jpg',
    category: 'desserts',
    allergens: ['dairy'],
    estimatedTime: 2,
    available: true
  },
  {
    id: 'fried-banana',
    name: 'Fritert Banan',
    description: 'Gyllen fritert banan med honning og sesam',
    price: 49,
    image: '/images/fried-banana.jpg',
    category: 'desserts',
    allergens: ['gluten'],
    customizations: customizations.filter(c => c.name === 'Ekstra saus'),
    estimatedTime: 5,
    available: true
  }
];

export const campaigns: Campaign[] = [
  {
    id: 'lunch-special',
    name: 'Lunsjtilbud',
    description: '20% rabatt på alle curryretter før kl 15:00',
    discount: 20,
    validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    applicableDishes: dishes.filter(d => d.category === 'curries').map(d => d.id)
  },
  {
    id: 'weekend-special',
    name: 'Helgetilbud',
    description: '15% rabatt på ordre over 300 kr i helger',
    discount: 15,
    validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    minimumOrder: 300
  }
]; 
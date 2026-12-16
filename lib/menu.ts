// ─────────────────────────────────────────────────────────────
// Jada's Bites — menu
// Edit names, prices, macros and add-ons here. Everything on the
// site (cards, cart, order email) reads from this file.
// Photos live in /public/menu/<id>.webp (for now: cut out of the printed menu; swap in real product shots later).
// ─────────────────────────────────────────────────────────────

export type CategoryId = "salad" | "pasta" | "wrap" | "sandwich" | "snack";

export type Ingredient =
  | "lettuce" | "carrot" | "corn" | "cucumber" | "tomato" | "egg" | "chicken"
  | "steak" | "bacon" | "mango" | "kani" | "pasta" | "parmesan" | "sesame"
  | "ham" | "spam" | "cheese" | "teriyaki" | "sriracha" | "bbq" | "banana"
  | "chia" | "rice" | "ube";

export interface AddOn { id: string; name: string; price: number }

export interface MenuItem {
  id: string;
  category: CategoryId;
  name: string;
  description: string;
  price: number;
  kcal: number; carbs: number; protein: number; fat: number;
  bestseller?: boolean;
  art: Ingredient[];          // drives the illustrated sticker
  photo?: string;             // optional real photo, e.g. "/menu/classic-chicken.jpg"
}

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  tagline: string;
  scribble: string;           // handwritten side note
  bg: string; ink: string; accent: string;
  addOns: AddOn[];
  options?: { label: string; choices: AddOn[] }; // required single choice (e.g. bread)
}

export const CATEGORIES: Category[] = [
  {
    id: "salad", name: "Salad Bowls", short: "Bowls",
    tagline: "Big, crunchy, zero sad-desk-lunch energy.",
    scribble: "the one that started it all ♡",
    bg: "#0a4a06", ink: "#b6fe00", accent: "#ff8a1f",
    addOns: [
      { id: "croutons", name: "Croutons", price: 10 },
      { id: "parm", name: "Extra Parmesan", price: 15 },
      { id: "dressing", name: "Extra Dressing", price: 20 },
      { id: "sesame", name: "Extra Sesame Dressing", price: 25 },
      { id: "bacon-bits", name: "Bacon Bits", price: 30 },
      { id: "egg", name: "Boiled Egg", price: 15 },
    ],
  },
  {
    id: "pasta", name: "Pasta Bowls", short: "Pasta",
    tagline: "Greens + fusilli. Because balance.",
    scribble: "carbs are a love language",
    bg: "#ff8a1f", ink: "#3b1d00", accent: "#ffdc13",
    addOns: [
      { id: "croutons", name: "Croutons", price: 10 },
      { id: "parm", name: "Extra Parmesan", price: 15 },
      { id: "dressing", name: "Extra Dressing", price: 20 },
      { id: "sesame", name: "Extra Sesame Dressing", price: 25 },
      { id: "bacon-bits", name: "Bacon Bits", price: 30 },
      { id: "egg", name: "Boiled Egg", price: 15 },
    ],
  },
  {
    id: "wrap", name: "Salad Wraps", short: "Wraps",
    tagline: "A whole salad you can eat with one hand.",
    scribble: "for the commute crowd",
    bg: "#ffdc13", ink: "#013900", accent: "#ff5a36",
    addOns: [
      { id: "cheese", name: "Sliced Cheese", price: 15 },
      { id: "sriracha-mayo", name: "Spicy Sriracha Mayo", price: 30 },
      { id: "dressing", name: "Extra Dressing", price: 15 },
      { id: "teriyaki", name: "Teriyaki Sauce", price: 20 },
      { id: "bbq", name: "BBQ Sauce", price: 20 },
    ],
  },
  {
    id: "sandwich", name: "Sandwiches", short: "Sandos",
    tagline: "Stacked tall. Packed with greens.",
    scribble: "double-decker, obviously",
    bg: "#f4ead5", ink: "#013900", accent: "#2f8a1c",
    addOns: [
      { id: "cheese", name: "Extra Cheese", price: 15 },
      { id: "bacon", name: "Bacon", price: 30 },
      { id: "ham", name: "Ham", price: 20 },
    ],
    options: {
      label: "Bread of your choice",
      choices: [
        { id: "white", name: "White Bread", price: 0 },
        { id: "wheat", name: "Wheat Bread", price: 10 },
      ],
    },
  },
  {
    id: "snack", name: "Healthy Snacks", short: "Snacks",
    tagline: "Overnight oats & sticky rice for the sweet tooth.",
    scribble: "breakfast? dessert? both.",
    bg: "#ffb3c7", ink: "#4a0f24", accent: "#7b3fe4",
    addOns: [
      { id: "mango", name: "Extra Mango", price: 30 },
      { id: "banana", name: "Extra Banana", price: 20 },
      { id: "honey", name: "Extra Honey", price: 15 },
      { id: "coco", name: "Extra Coconut Sauce", price: 20 },
    ],
  },
];

export const MENU: MenuItem[] = [
  // ── Salad Bowls
  { id: "classic-chicken", photo: "/menu/classic-chicken.webp", category: "salad", name: "Classic Chicken Bowl", bestseller: true,
    description: "Grilled chicken, boiled egg, lettuce, carrots, cucumber, cherry tomatoes, corn, parmesan, house dressing.",
    price: 150, kcal: 350, carbs: 20, protein: 33, fat: 15,
    art: ["lettuce", "chicken", "egg", "carrot", "corn", "cucumber", "tomato", "parmesan"] },
  { id: "steak-greens", photo: "/menu/steak-greens.webp", category: "salad", name: "Steak & Greens Bowl", bestseller: true,
    description: "Sliced steak, lettuce, carrots, cucumber, cherry tomatoes, corn, parmesan, house dressing.",
    price: 180, kcal: 320, carbs: 15, protein: 28, fat: 17,
    art: ["lettuce", "steak", "carrot", "corn", "cucumber", "tomato", "parmesan"] },
  { id: "bacon-crunch", photo: "/menu/bacon-crunch.webp", category: "salad", name: "Bacon Crunch Bowl",
    description: "Crispy bacon, boiled egg, lettuce, carrots, cucumber, cherry tomatoes, corn, parmesan, house dressing.",
    price: 140, kcal: 500, carbs: 16, protein: 23, fat: 37,
    art: ["lettuce", "bacon", "egg", "carrot", "corn", "cucumber", "tomato", "parmesan"] },
  { id: "mango-kani", photo: "/menu/mango-kani.webp", category: "salad", name: "Mango Kani Bowl",
    description: "Crabstick, ripe mango, lettuce, carrots, cucumber, corn, toasted sesame dressing.",
    price: 140, kcal: 285, carbs: 22, protein: 14, fat: 15,
    art: ["lettuce", "kani", "mango", "carrot", "corn", "cucumber", "sesame"] },
  { id: "sunny-egg", photo: "/menu/sunny-egg.webp", category: "salad", name: "Sunny Egg Bowl",
    description: "Boiled eggs, lettuce, carrots, cucumber, cherry tomatoes, corn, parmesan, house dressing.",
    price: 120, kcal: 260, carbs: 14, protein: 13, fat: 17,
    art: ["lettuce", "egg", "carrot", "corn", "cucumber", "tomato", "parmesan"] },
  { id: "garden-veggie", photo: "/menu/garden-veggie.webp", category: "salad", name: "Garden Veggie Bowl",
    description: "Lettuce, carrots, cucumber, tomatoes, corn, parmesan, house dressing. Light and clean.",
    price: 110, kcal: 160, carbs: 16, protein: 5, fat: 8,
    art: ["lettuce", "carrot", "corn", "cucumber", "tomato", "parmesan"] },

  // ── Pasta Bowls
  { id: "chicken-pasta", photo: "/menu/chicken-pasta.webp", category: "pasta", name: "Chicken Pasta Bowl", bestseller: true,
    description: "Grilled chicken, fusilli, lettuce, cherry tomatoes, carrots, cucumber, corn, parmesan, house ranch.",
    price: 160, kcal: 475, carbs: 47, protein: 31, fat: 18,
    art: ["lettuce", "pasta", "chicken", "tomato", "carrot", "cucumber", "corn"] },
  { id: "steak-pasta", photo: "/menu/steak-pasta.webp", category: "pasta", name: "Steak Pasta Bowl",
    description: "Sliced steak, fusilli, lettuce, cherry tomatoes, carrots, cucumber, corn, parmesan, house ranch.",
    price: 190, kcal: 470, carbs: 47, protein: 31, fat: 18,
    art: ["lettuce", "pasta", "steak", "tomato", "carrot", "cucumber", "corn"] },
  { id: "kani-pasta", photo: "/menu/kani-pasta.webp", category: "pasta", name: "Kani Mango Pasta Bowl",
    description: "Crabstick, mango, fusilli, lettuce, carrots, cucumber, corn, parmesan, sesame dressing.",
    price: 150, kcal: 460, carbs: 57, protein: 17, fat: 18,
    art: ["lettuce", "pasta", "kani", "mango", "carrot", "cucumber", "corn"] },
  { id: "blt-pasta", photo: "/menu/blt-pasta.webp", category: "pasta", name: "BLT Pasta Bowl",
    description: "Bacon, fusilli, lettuce, cherry tomatoes, carrots, cucumber, corn, parmesan, house ranch.",
    price: 150, kcal: 515, carbs: 46, protein: 20, fat: 28,
    art: ["lettuce", "pasta", "bacon", "tomato", "carrot", "cucumber", "corn"] },

  // ── Wraps
  { id: "caesar-wrap", photo: "/menu/caesar-wrap.webp", category: "wrap", name: "Chicken Caesar Wrap", bestseller: true,
    description: "Grilled chicken, lettuce, tomatoes, cucumber, house dressing in a soft pita.",
    price: 150, kcal: 425, carbs: 34, protein: 30, fat: 19,
    art: ["chicken", "lettuce", "tomato", "cucumber"] },
  { id: "sriracha-wrap", photo: "/menu/sriracha-wrap.webp", category: "wrap", name: "Spicy Sriracha Wrap", bestseller: true,
    description: "Sriracha-glazed chicken, lettuce, tomatoes, cucumber, house dressing in a soft pita.",
    price: 170, kcal: 510, carbs: 36, protein: 31, fat: 30,
    art: ["sriracha", "lettuce", "tomato", "cucumber"] },
  { id: "teriyaki-wrap", photo: "/menu/teriyaki-wrap.webp", category: "wrap", name: "Teriyaki Chicken Wrap",
    description: "Teriyaki chicken, lettuce, tomatoes, cucumber, house dressing in a soft pita.",
    price: 160, kcal: 490, carbs: 45, protein: 30, fat: 22,
    art: ["teriyaki", "lettuce", "tomato", "cucumber"] },
  { id: "bbq-wrap", photo: "/menu/bbq-wrap.webp", category: "wrap", name: "Smoky BBQ Wrap",
    description: "BBQ chicken, lettuce, tomatoes, cucumber, house dressing in a soft pita.",
    price: 160, kcal: 510, carbs: 42, protein: 30, fat: 26,
    art: ["bbq", "lettuce", "tomato", "cucumber"] },

  // ── Sandwiches
  { id: "chicken-sando", photo: "/menu/chicken-sando.webp", category: "sandwich", name: "Chicken Sandwich", bestseller: true,
    description: "Chicken, lettuce, tomatoes, cucumber, boiled egg, cheese, house dressing.",
    price: 150, kcal: 560, carbs: 37, protein: 35, fat: 30,
    art: ["chicken", "lettuce", "tomato", "egg", "cheese"] },
  { id: "bacon-sando", photo: "/menu/bacon-sando.webp", category: "sandwich", name: "Bacon Sandwich", bestseller: true,
    description: "Bacon, lettuce, tomatoes, cucumber, boiled egg, cheese, house dressing.",
    price: 140, kcal: 630, carbs: 36, protein: 28, fat: 43,
    art: ["bacon", "lettuce", "tomato", "egg", "cheese"] },
  { id: "spam-sando", photo: "/menu/spam-sando.webp", category: "sandwich", name: "Spam Sandwich",
    description: "Pan-seared luncheon meat, lettuce, tomatoes, cucumber, boiled egg, cheese, house dressing.",
    price: 130, kcal: 610, carbs: 37, protein: 26, fat: 40,
    art: ["spam", "lettuce", "tomato", "egg", "cheese"] },
  { id: "ham-sando", photo: "/menu/ham-sando.webp", category: "sandwich", name: "Ham Sandwich",
    description: "Ham, lettuce, tomatoes, cucumber, boiled egg, cheese, house dressing.",
    price: 120, kcal: 510, carbs: 36, protein: 27, fat: 28,
    art: ["ham", "lettuce", "tomato", "egg", "cheese"] },

  // ── Snacks
  { id: "mango-sticky", photo: "/menu/mango-sticky.webp", category: "snack", name: "Mango Sticky Rice", bestseller: true,
    description: "Sweet mango over plain + ube sticky rice, finished with coconut sauce.",
    price: 120, kcal: 485, carbs: 83, protein: 6, fat: 15,
    art: ["mango", "rice", "ube", "sesame"] },
  { id: "mango-oats", photo: "/menu/mango-oats.webp", category: "snack", name: "Mango Overnight Oats",
    description: "Oats, mango, chia seeds, fresh milk, honey. Made the night before.",
    price: 110, kcal: 480, carbs: 67, protein: 15, fat: 17,
    art: ["mango", "chia"] },
  { id: "banana-oats", photo: "/menu/banana-oats.webp", category: "snack", name: "Banana Overnight Oats",
    description: "Oats, banana, chia seeds, fresh milk, honey. Made the night before.",
    price: 100, kcal: 490, carbs: 69, protein: 15, fat: 17,
    art: ["banana", "chia"] },
  { id: "mixed-oats", photo: "/menu/mixed-oats.webp", category: "snack", name: "Mixed Overnight Oats", bestseller: true,
    description: "Oats, mango, banana, chia seeds, fresh milk, honey. The best of both.",
    price: 120, kcal: 495, carbs: 70, protein: 15, fat: 17,
    art: ["mango", "banana", "chia"] },
];

export const peso = (n: number) => `₱${n.toLocaleString("en-PH")}`;

const foods = [
  {
    name: "Chicken Biryani",
    slug: "chicken-biryani",
    description:
      "Fragrant basmati rice cooked with tender chicken, aromatic spices, fried onions, and fresh herbs.",
    foodType: "non_veg",

    pricing: {
      originalPrice: 249,
      sellingPrice: 199,
    },

    discountPercentage: 20,
    isVegetarian: false,
    isVegan: false,
    spiceLevel: "medium",
    preparationTime: 25,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1563379091339-03246963d51a",
  },

  {
    name: "Paneer Biryani",
    slug: "paneer-biryani",
    description:
      "Aromatic basmati rice layered with marinated paneer, vegetables, herbs, and traditional biryani spices.",
    foodType: "veg",

    pricing: {
      originalPrice: 229,
      sellingPrice: 195,
    },

    discountPercentage: 15,
    isVegetarian: true,
    isVegan: false,
    spiceLevel: "medium",
    preparationTime: 25,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1596797038530-2c107229654b",
  },

  {
    name: "Margherita Pizza",
    slug: "margherita-pizza",
    description:
      "Classic pizza topped with tomato sauce, mozzarella cheese, and fresh basil.",
    foodType: "veg",

    pricing: {
      originalPrice: 199,
      sellingPrice: 169,
    },

    discountPercentage: 15,
    isVegetarian: true,
    isVegan: false,
    spiceLevel: "mild",
    preparationTime: 20,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002",
  },

  {
    name: "Farmhouse Pizza",
    slug: "farmhouse-pizza",
    description:
      "Loaded pizza with fresh vegetables, mushrooms, bell peppers, onions, and mozzarella.",
    foodType: "veg",

    pricing: {
      originalPrice: 299,
      sellingPrice: 239,
    },

    discountPercentage: 20,
    isVegetarian: true,
    isVegan: false,
    spiceLevel: "mild",
    preparationTime: 25,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38",
  },

  {
    name: "Classic Chicken Burger",
    slug: "classic-chicken-burger",
    description:
      "Crispy chicken patty with lettuce, tomato, cheese, and signature sauce in a toasted bun.",
    foodType: "non_veg",

    pricing: {
      originalPrice: 179,
      sellingPrice: 152,
    },

    discountPercentage: 15,
    isVegetarian: false,
    isVegan: false,
    spiceLevel: "mild",
    preparationTime: 15,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
  },

  {
    name: "Veggie Burger",
    slug: "veggie-burger",
    description:
      "Crispy vegetable patty with fresh lettuce, tomato, onion, and creamy sauce.",
    foodType: "veg",

    pricing: {
      originalPrice: 149,
      sellingPrice: 119,
    },

    discountPercentage: 20,
    isVegetarian: true,
    isVegan: false,
    spiceLevel: "mild",
    preparationTime: 15,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1520072959219-c595dc870360",
  },

  {
    name: "Masala Dosa",
    slug: "masala-dosa",
    description:
      "Crispy South Indian dosa filled with spiced potato masala, served with chutneys and sambar.",
    foodType: "veg",

    pricing: {
      originalPrice: 119,
      sellingPrice: 107,
    },

    discountPercentage: 10,
    isVegetarian: true,
    isVegan: true,
    spiceLevel: "medium",
    preparationTime: 15,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1589301760014-d929f3979dbc",
  },

  {
    name: "Idli Sambar",
    slug: "idli-sambar",
    description:
      "Soft steamed rice cakes served with flavorful sambar and coconut chutney.",
    foodType: "veg",

    pricing: {
      originalPrice: 89,
      sellingPrice: 80,
    },

    discountPercentage: 10,
    isVegetarian: true,
    isVegan: true,
    spiceLevel: "mild",
    preparationTime: 10,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1630383249896-424e482df921",
  },

  {
    name: "Paneer Butter Masala",
    slug: "paneer-butter-masala",
    description:
      "Soft paneer cubes cooked in a rich tomato, butter, and aromatic spice gravy.",
    foodType: "veg",

    pricing: {
      originalPrice: 219,
      sellingPrice: 175,
    },

    discountPercentage: 20,
    isVegetarian: true,
    isVegan: false,
    spiceLevel: "medium",
    preparationTime: 20,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1631452180519-c014fe946bc7",
  },

  {
    name: "Butter Chicken",
    slug: "butter-chicken",
    description:
      "Tender chicken cooked in a creamy tomato-based gravy with butter and aromatic spices.",
    foodType: "non_veg",

    pricing: {
      originalPrice: 279,
      sellingPrice: 223,
    },

    discountPercentage: 20,
    isVegetarian: false,
    isVegan: false,
    spiceLevel: "medium",
    preparationTime: 25,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398",
  },

  {
    name: "Chicken Noodles",
    slug: "chicken-noodles",
    description:
      "Stir-fried noodles with chicken, vegetables, spring onions, and savory sauces.",
    foodType: "non_veg",

    pricing: {
      originalPrice: 189,
      sellingPrice: 161,
    },

    discountPercentage: 15,
    isVegetarian: false,
    isVegan: false,
    spiceLevel: "medium",
    preparationTime: 15,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624",
  },

  {
    name: "Veg Fried Rice",
    slug: "veg-fried-rice",
    description:
      "Wok-tossed rice with fresh vegetables, spring onions, and flavorful Chinese sauces.",
    foodType: "veg",

    pricing: {
      originalPrice: 159,
      sellingPrice: 135,
    },

    discountPercentage: 15,
    isVegetarian: true,
    isVegan: true,
    spiceLevel: "medium",
    preparationTime: 15,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1603133872878-684f208fb84b",
  },

  {
    name: "Chocolate Brownie",
    slug: "chocolate-brownie",
    description:
      "Rich and fudgy chocolate brownie served warm.",
    foodType: "veg",

    pricing: {
      originalPrice: 99,
      sellingPrice: 89,
    },

    discountPercentage: 10,
    isVegetarian: true,
    isVegan: false,
    spiceLevel: "none",
    preparationTime: 10,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1564355808539-22fda35bed7e",
  },

  {
    name: "Chocolate Milkshake",
    slug: "chocolate-milkshake",
    description:
      "Creamy chocolate milkshake made with rich chocolate and chilled milk.",
    foodType: "veg",

    pricing: {
      originalPrice: 129,
      sellingPrice: 110,
    },

    discountPercentage: 15,
    isVegetarian: true,
    isVegan: false,
    spiceLevel: "none",
    preparationTime: 8,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1572490122747-3968b75cc699",
  },

  {
    name: "Fresh Fruit Bowl",
    slug: "fresh-fruit-bowl",
    description:
      "A refreshing bowl of seasonal fruits for a light and nutritious meal.",
    foodType: "veg",

    pricing: {
      originalPrice: 139,
      sellingPrice: 125,
    },

    discountPercentage: 10,
    isVegetarian: true,
    isVegan: true,
    spiceLevel: "none",
    preparationTime: 8,
    isAvailable: true,
    isActive: true,

    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd",
  },
];

module.exports = foods;
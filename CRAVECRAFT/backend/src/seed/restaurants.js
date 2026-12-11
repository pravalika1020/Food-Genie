const restaurants = [
  {
    name: "CraveCraft Kitchen",
    slug: "cravecraft-kitchen",
    description:
      "A multi-cuisine kitchen serving delicious food at affordable prices.",
    phone: "9876543210",
    email: "kitchen@cravecraft.com",
    address: {
      addressLine1: "12 Food Street",
      city: "Hyderabad",
      state: "Telangana",
      postalCode: "500001",
      country: "India",
    },
    location: {
      type: "Point",
      coordinates: [78.4867, 17.385],
    },
    cuisines: [
      "Biryani",
      "North Indian",
      "Chinese",
      "Fast Food",
    ],
    rating: 4.5,
    reviewCount: 1250,
    averageDeliveryTime: 30,
    minimumOrderAmount: 99,
    deliveryRadius: 8,
    isOpen: true,
    isActive: true,
    isApproved: true,
  },

  {
    name: "Hyderabad Biryani House",
    slug: "hyderabad-biryani-house",
    description:
      "Authentic Hyderabad-style biryani prepared with traditional spices and fresh ingredients.",
    phone: "9876543211",
    email: "biryani@cravecraft.com",
    address: {
      addressLine1: "25 Biryani Road",
      city: "Hyderabad",
      state: "Telangana",
      postalCode: "500032",
      country: "India",
    },
    location: {
      type: "Point",
      coordinates: [78.4071, 17.4435],
    },
    cuisines: [
      "Biryani",
      "North Indian",
    ],
    rating: 4.7,
    reviewCount: 2150,
    averageDeliveryTime: 35,
    minimumOrderAmount: 99,
    deliveryRadius: 10,
    isOpen: true,
    isActive: true,
    isApproved: true,
  },

  {
    name: "Urban Pizza Co.",
    slug: "urban-pizza-co",
    description:
      "Freshly baked pizzas with premium toppings and generous portions.",
    phone: "9876543212",
    email: "pizza@cravecraft.com",
    address: {
      addressLine1: "18 Jubilee Hills",
      city: "Hyderabad",
      state: "Telangana",
      postalCode: "500033",
      country: "India",
    },
    location: {
      type: "Point",
      coordinates: [78.4111, 17.4326],
    },
    cuisines: [
      "Pizza",
      "Fast Food",
    ],
    rating: 4.4,
    reviewCount: 980,
    averageDeliveryTime: 25,
    minimumOrderAmount: 99,
    deliveryRadius: 7,
    isOpen: true,
    isActive: true,
    isApproved: true,
  },

  {
    name: "Dosa Junction",
    slug: "dosa-junction",
    description:
      "Authentic South Indian breakfast and tiffin prepared fresh throughout the day.",
    phone: "9876543213",
    email: "dosa@cravecraft.com",
    address: {
      addressLine1: "44 Tiffin Street",
      city: "Hyderabad",
      state: "Telangana",
      postalCode: "500034",
      country: "India",
    },
    location: {
      type: "Point",
      coordinates: [78.4152, 17.4239],
    },
    cuisines: [
      "South Indian",
      "Healthy Food",
    ],
    rating: 4.6,
    reviewCount: 1675,
    averageDeliveryTime: 20,
    minimumOrderAmount: 99,
    deliveryRadius: 6,
    isOpen: true,
    isActive: true,
    isApproved: true,
  },

  {
    name: "Spice Garden",
    slug: "spice-garden",
    description:
      "Flavorful North Indian curries, breads, rice dishes, and vegetarian specialties.",
    phone: "9876543214",
    email: "spice@cravecraft.com",
    address: {
      addressLine1: "7 Spice Avenue",
      city: "Hyderabad",
      state: "Telangana",
      postalCode: "500081",
      country: "India",
    },
    location: {
      type: "Point",
      coordinates: [78.3829, 17.4483],
    },
    cuisines: [
      "North Indian",
      "Healthy Food",
    ],
    rating: 4.3,
    reviewCount: 820,
    averageDeliveryTime: 30,
    minimumOrderAmount: 99,
    deliveryRadius: 8,
    isOpen: true,
    isActive: true,
    isApproved: true,
  },

  {
    name: "Wok Express",
    slug: "wok-express",
    description:
      "Quick and flavorful Chinese and Indo-Chinese dishes prepared fresh to order.",
    phone: "9876543215",
    email: "wok@cravecraft.com",
    address: {
      addressLine1: "21 Market Road",
      city: "Hyderabad",
      state: "Telangana",
      postalCode: "500084",
      country: "India",
    },
    location: {
      type: "Point",
      coordinates: [78.3772, 17.4401],
    },
    cuisines: [
      "Chinese",
      "Fast Food",
    ],
    rating: 4.2,
    reviewCount: 640,
    averageDeliveryTime: 25,
    minimumOrderAmount: 99,
    deliveryRadius: 7,
    isOpen: true,
    isActive: true,
    isApproved: true,
  },
];

module.exports = restaurants;
const Restaurant = {
  id: "",
  ownerId: "",

  name: "",
  description: "",
  image: "",

  phone: "",
  email: "",

  address: {
    street: "",
    city: "",
    state: "",
    pincode: "",
  },

  location: {
    latitude: 0,
    longitude: 0,
  },

  cuisines: [],

  rating: 0,
  totalReviews: 0,

  deliveryTime: 30,
  deliveryFee: 30,

  isOpen: false,
  isActive: true,

  createdAt: null,
  updatedAt: null,
};

module.exports = Restaurant;
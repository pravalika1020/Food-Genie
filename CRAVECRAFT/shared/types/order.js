const Order = {
  id: "",
  userId: "",
  restaurantId: "",
  deliveryPartnerId: "",

  items: [],

  addressId: "",

  subtotal: 0,
  discount: 0,
  deliveryFee: 0,
  platformFee: 10,
  totalAmount: 0,

  paymentStatus: "pending",
  paymentMethod: "",

  status: "pending",

  couponCode: "",

  estimatedDeliveryTime: null,

  createdAt: null,
  updatedAt: null,
};

module.exports = Order;
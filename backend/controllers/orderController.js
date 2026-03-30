const Cart = require("../models/cartModel");
const Order = require("../models/orderModel");
const Product = require("../models/productModel");
const User = require("../models/userModel");
const { getGroceryExpiryInfo } = require("../utils/groceryPricing");

const calculatePrices = (itemsPrice) => {
  const shippingPrice = itemsPrice > 1000 ? 0 : 50;
  const taxPrice = Number((itemsPrice * 0.05).toFixed(2));
  const totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));

  return {
    shippingPrice,
    taxPrice,
    totalPrice,
  };
};

const validateShippingAddress = (address) => {
  const requiredFields = [
    "fullName",
    "addressLine1",
    "city",
    "state",
    "postalCode",
    "country",
    "phone",
  ];

  for (const field of requiredFields) {
    if (!address || !address[field]) {
      return field;
    }
  }

  return null;
};

// @desc    Place order from current cart
// @route   POST /api/orders
// @access  Private
const placeOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod = "cod" } = req.body;

    const missingField = validateShippingAddress(shippingAddress);
    if (missingField) {
      return res.status(400).json({
        success: false,
        message: `shippingAddress.${missingField} is required`,
      });
    }

    const allowedPaymentMethods = ["cod", "card", "upi"];
    if (!allowedPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method. Allowed: cod, card, upi",
      });
    }

    const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty. Add items before placing an order",
      });
    }

    const orderItems = [];
    let itemsPrice = 0;

    for (const item of cart.items) {
      const product = item.product;

      if (!product) {
        return res.status(400).json({
          success: false,
          message: "A product in your cart no longer exists",
        });
      }

      if (item.quantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available stock: ${product.stock}`,
        });
      }

      const pricing = getGroceryExpiryInfo(product);
      const effectivePrice = pricing.discountedPrice;
      const subtotal = effectivePrice * item.quantity;
      itemsPrice += subtotal;

      orderItems.push({
        product: product._id,
        name: product.name,
        imageUrl: product.imageUrl,
        category: product.category,
        quantity: item.quantity,
        price: effectivePrice,
        originalPrice: pricing.originalPrice,
        discountPercentage: pricing.discountPercentage,
        subtotal,
      });
    }

    const { shippingPrice, taxPrice, totalPrice } = calculatePrices(itemsPrice);

    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      orderStatus: "pending",
    });

    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: {
          stock: -item.quantity,
          soldCount: item.quantity,
        },
      });
    }

    cart.items = [];
    await cart.save();

    const createdOrder = await Order.findById(order._id).populate(
      "items.product",
      "name price category imageUrl"
    );

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: createdOrder,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get current user's order history
// @route   GET /api/orders/my
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate("items.product", "name imageUrl category price");

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single order by ID (owner or admin)
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email role")
      .populate("items.product", "name imageUrl category price");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const requester = await User.findById(req.user.id);
    const isAdmin = requester && requester.role === "admin";
    const isOwner = order.user._id.toString() === req.user.id;

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this order",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID",
    });
  }
};

// @desc    Admin: update order status
// @route   PATCH /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Allowed: pending, confirmed, shipped, delivered, cancelled",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    order.orderStatus = status;

    if (status === "delivered") {
      order.deliveredAt = new Date();
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID",
    });
  }
};

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
};

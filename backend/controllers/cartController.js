const Cart = require("../models/cartModel");
const Product = require("../models/productModel");
const { getGroceryExpiryInfo } = require("../utils/groceryPricing");

const buildCartResponse = (cart) => {
  const items = cart.items.map((item) => {
    const product = item.product;
    const pricing = getGroceryExpiryInfo(product);
    const price = pricing.discountedPrice;
    const subtotal = price * item.quantity;

    return {
      product: {
        id: product?._id,
        name: product?.name,
        price,
        originalPrice: pricing.originalPrice,
        discountPercentage: pricing.discountPercentage,
        isExpiringSoon: pricing.isExpiringSoon,
        expiryBadge: pricing.expiryBadge,
        daysToExpiry: pricing.daysToExpiry,
        imageUrl: product?.imageUrl,
        category: product?.category,
        stock: product?.stock,
      },
      quantity: item.quantity,
      subtotal,
    };
  });

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.subtotal, 0);

  return {
    id: cart._id,
    user: cart.user,
    items,
    summary: {
      totalItems,
      totalPrice,
    },
    updatedAt: cart.updatedAt,
    createdAt: cart.createdAt,
  };
};

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate("items.product");

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await Cart.findById(cart._id).populate("items.product");
  }

  return cart;
};

// @desc    Get current user's cart
// @route   GET /api/cart
// @access  Private
const getMyCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user.id);

    return res.status(200).json({
      success: true,
      data: buildCartResponse(cart),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Add item to cart
// @route   POST /api/cart/items
// @access  Private
const addItemToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "productId is required",
      });
    }

    const qty = Number(quantity);
    if (Number.isNaN(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        message: "quantity must be a number greater than or equal to 1",
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const cart = await getOrCreateCart(req.user.id);
    const existingItem = cart.items.find(
      (item) => item.product._id.toString() === productId
    );

    if (existingItem) {
      const updatedQty = existingItem.quantity + qty;
      if (updatedQty > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} units available in stock`,
        });
      }
      existingItem.quantity = updatedQty;
    } else {
      if (qty > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} units available in stock`,
        });
      }
      cart.items.push({ product: productId, quantity: qty });
    }

    await cart.save();
    const updatedCart = await Cart.findById(cart._id).populate("items.product");

    return res.status(200).json({
      success: true,
      message: "Item added to cart",
      data: buildCartResponse(updatedCart),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/items/:productId
// @access  Private
const updateCartItemQuantity = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    const qty = Number(quantity);
    if (Number.isNaN(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        message: "quantity must be a number greater than or equal to 1",
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (qty > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} units available in stock`,
      });
    }

    const cart = await getOrCreateCart(req.user.id);
    const item = cart.items.find((entry) => entry.product._id.toString() === productId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart",
      });
    }

    item.quantity = qty;
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate("items.product");

    return res.status(200).json({
      success: true,
      message: "Cart item quantity updated",
      data: buildCartResponse(updatedCart),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/items/:productId
// @access  Private
const removeItemFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await getOrCreateCart(req.user.id);
    const initialLength = cart.items.length;

    cart.items = cart.items.filter(
      (item) => item.product._id.toString() !== productId
    );

    if (cart.items.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: "Item not found in cart",
      });
    }

    await cart.save();
    const updatedCart = await Cart.findById(cart._id).populate("items.product");

    return res.status(200).json({
      success: true,
      message: "Item removed from cart",
      data: buildCartResponse(updatedCart),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Clear entire cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user.id);
    cart.items = [];
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate("items.product");

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
      data: buildCartResponse(updatedCart),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getMyCart,
  addItemToCart,
  updateCartItemQuantity,
  removeItemFromCart,
  clearCart,
};

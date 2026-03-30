const User = require("../models/userModel");
const Product = require("../models/productModel");
const Order = require("../models/orderModel");
const { enrichProductWithPricing, getGroceryExpiryInfo } = require("../utils/groceryPricing");

// @desc    Admin: Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (_req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Admin: Get single user
// @route   GET /api/admin/users/:id
// @access  Private/Admin
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (_error) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID",
    });
  }
};

// @desc    Admin: Update user
// @route   PATCH /api/admin/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
  try {
    const { name, email, role, isActive } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (role !== undefined) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;

    const updatedUser = await User.findByIdAndUpdate(req.params.id, updateData, {
      returnDocument: "after",
      runValidators: true,
      select: "-password",
    });

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Admin: Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (_error) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID",
    });
  }
};

// @desc    Admin: Get products (with optional filters)
// @route   GET /api/admin/products
// @access  Private/Admin
const getAdminProducts = async (req, res) => {
  try {
    const filter = {};

    if (req.query.category) {
      filter.category = req.query.category.toLowerCase();
    }

    if (req.query.search) {
      filter.name = { $regex: req.query.search, $options: "i" };
    }

    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .populate("createdBy", "name email role");

    const enrichedProducts = products.map((product) => enrichProductWithPricing(product));

    return res.status(200).json({
      success: true,
      count: enrichedProducts.length,
      data: enrichedProducts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Admin: Delete product
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
const deleteAdminProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (_error) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID",
    });
  }
};

// @desc    Admin: Get all orders
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAdminOrders = async (_req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("user", "name email role")
      .populate("items.product", "name category price imageUrl");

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

// @desc    Admin: Get order by id
// @route   GET /api/admin/orders/:id
// @access  Private/Admin
const getAdminOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email role")
      .populate("items.product", "name category price imageUrl");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (_error) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID",
    });
  }
};

// @desc    Admin: Update order status
// @route   PATCH /api/admin/orders/:id/status
// @access  Private/Admin
const updateAdminOrderStatus = async (req, res) => {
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
  } catch (_error) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID",
    });
  }
};

// @desc    Admin: Expiry alerts dashboard data
// @route   GET /api/admin/dashboard/expiry-alerts?days=7
// @access  Private/Admin
const getExpiryAlerts = async (req, res) => {
  try {
    const days = Number(req.query.days) || 7;
    const now = new Date();
    const thresholdDate = new Date(now);
    thresholdDate.setDate(now.getDate() + days);

    const expiringSoon = await Product.find({
      category: "grocery",
      expiryDate: {
        $ne: null,
        $lte: thresholdDate,
      },
    }).sort({ expiryDate: 1 });

    const mapped = expiringSoon.map((product) => {
      const pricing = getGroceryExpiryInfo(product, now);
      const productData = product.toObject();

      return {
        ...productData,
        pricing,
        recommendedAction:
          pricing.isExpired || (pricing.daysToExpiry !== null && pricing.daysToExpiry <= 1)
            ? "Immediate clearance campaign"
            : pricing.daysToExpiry !== null && pricing.daysToExpiry <= 3
              ? "Priority promotion"
              : "Monitor and promote",
      };
    });

    const expired = mapped.filter((product) => product.pricing.isExpired);
    const nearExpiry = mapped.filter(
      (product) => !product.pricing.isExpired && product.pricing.isExpiringSoon
    );
    const criticalCount = mapped.filter(
      (product) => product.pricing.daysToExpiry !== null && product.pricing.daysToExpiry <= 1
    ).length;
    const highPriorityCount = mapped.filter(
      (product) => product.pricing.daysToExpiry !== null && product.pricing.daysToExpiry > 1 && product.pricing.daysToExpiry <= 3
    ).length;
    const mediumPriorityCount = mapped.filter(
      (product) => product.pricing.daysToExpiry !== null && product.pricing.daysToExpiry > 3 && product.pricing.daysToExpiry <= 7
    ).length;

    return res.status(200).json({
      success: true,
      data: {
        days,
        thresholdDate,
        totalExpiringOrExpired: mapped.length,
        nearExpiryCount: nearExpiry.length,
        expiredCount: expired.length,
        priority: {
          criticalCount,
          highPriorityCount,
          mediumPriorityCount,
        },
        nearExpiry,
        expired,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getAdminProducts,
  deleteAdminProduct,
  getAdminOrders,
  getAdminOrderById,
  updateAdminOrderStatus,
  getExpiryAlerts,
};

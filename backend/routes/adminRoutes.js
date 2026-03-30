const express = require("express");

const {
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
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/users", getUsers);
router.get("/users/:id", getUserById);
router.patch("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

router.get("/products", getAdminProducts);
router.delete("/products/:id", deleteAdminProduct);

router.get("/orders", getAdminOrders);
router.get("/orders/:id", getAdminOrderById);
router.patch("/orders/:id/status", updateAdminOrderStatus);

router.get("/dashboard/expiry-alerts", getExpiryAlerts);

module.exports = router;

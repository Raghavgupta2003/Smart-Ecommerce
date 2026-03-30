const mongoose = require("mongoose");

const tryOnResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    userImageUrl: {
      type: String,
      required: true,
    },
    productImageUrl: {
      type: String,
      required: true,
    },
    previewImageUrl: {
      type: String,
      required: true,
    },
    engine: {
      type: String,
      default: "mock-v1",
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.72,
    },
    metadata: {
      position: {
        top: { type: Number, default: 18 },
        left: { type: Number, default: 22 },
        width: { type: Number, default: 56 },
      },
      scale: {
        type: Number,
        default: 1,
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("TryOnResult", tryOnResultSchema);

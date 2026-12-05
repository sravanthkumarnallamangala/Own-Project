const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema({
  trackingId: String,
  name: String,
  phone: String,
  category: String,
  location: String,
  description: String,
  image: String,
  department: String,
  status: { type: String, default: "Pending" }
}, { timestamps: true });

module.exports = mongoose.model("Complaint", complaintSchema);
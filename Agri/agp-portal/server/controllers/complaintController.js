const Complaint = require("../models/Complaint");

exports.createComplaint = async (req, res) => {
  try {
    const { name, phone, category, location, description, image } = req.body;

    let dept = "Panchayat";
    if(category==="Road") dept="PWD";
    if(category==="Water") dept="Water Dept";
    if(category==="Garbage") dept="Sanitation";

    const trackingId = "AGP-" + Math.floor(10000 + Math.random()*90000);

    const complaint = await Complaint.create({
      trackingId,
      name,
      phone,
      category,
      location,
      description,
      image,
      department: dept
    });

    res.json(complaint);
  } catch(err){
    res.status(500).json(err.message);
  }
};

exports.getAllComplaints = async (req, res) => {
  const data = await Complaint.find().sort({createdAt:-1});
  res.json(data);
};

exports.getComplaint = async (req, res) => {
  const data = await Complaint.findOne({trackingId:req.params.id});
  res.json(data);
};

exports.updateStatus = async (req, res) => {
  const c = await Complaint.findOne({trackingId:req.params.id});
  c.status = req.body.status;
  await c.save();
  res.json(c);
};
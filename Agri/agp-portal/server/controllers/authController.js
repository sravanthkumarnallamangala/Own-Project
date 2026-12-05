const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.login = async (req,res)=>{
  const admin = await Admin.findOne({username:req.body.username});
  if(!admin) return res.status(400).send("No user");

  const valid = await bcrypt.compare(req.body.password, admin.password);
  if(!valid) return res.status(400).send("Wrong password");

  const token = jwt.sign({id:admin._id}, process.env.JWT_SECRET);
  res.json({token});
};
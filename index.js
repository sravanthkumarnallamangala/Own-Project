import bodyParser from "body-parser";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import rout from "./router/userRouter.js";


const app = express();
app.use(bodyParser.json());
dotenv.config();
const PORT = process.env.PORT || 5000;
const MONGO_URL = process.env.MONGO_URL;
mongoose.connect(MONGO_URL).then(() => {
    console.log("Database is connected sucessfully");
    
app.listen(PORT, () => {
    console.log('Server is running on the port ${PORT}');
    })
}) 
.catch((error)=> console.log(error));

app.use("/api/user",rout);
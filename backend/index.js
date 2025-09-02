import express from "express";
import mongoose from "mongoose";
import cors from 'cors';
import axios from "axios";
import vehicleRoutes from "./routes/vehicleRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors()); 
app.use(express.json());

app.use("/api/vehicles", vehicleRoutes);
app.use("/api/bookings", bookingRoutes);

app.get("/",(req,res)=>{
  return res.status(200).send("hello world") 
})

app.get("/api/distance", async (req, res) => {
  const { from, to } = req.query;
  const apiKey = "AIzaSyDi6e0958hgIzf2hQOAjkXYSng-a_S_Xpo";

  try {
    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${from}&destinations=${to}&key=${apiKey}`
    );
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch distance" });
  }
});



mongoose
  .connect(process.env.mongoDB_URL)
  .then(() => {
    console.log("connected to database...");
    app.listen(process.env.PORT, () => {
      console.log(`app is listening http://localhost:${process.env.PORT}`);
    });
  })
  .catch((error) => {
    console.log(error);
  });


import express from "express";
import {
  bookVehicle,
  getAllBookings,
  deleteBooking,
} from "../controllers/bookingControllers.js";

const router = express.Router();

router.post("/", bookVehicle);

router.get("/", getAllBookings);

router.delete("/:id", deleteBooking);


export default router;

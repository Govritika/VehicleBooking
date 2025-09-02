
import express from "express";
import {
  addVehicle,
  allVehicles,
  getAvailableVehicles,
} from "../controllers/vehicleControllers.js";
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const router = express.Router();

// Add a new vehicle
router.post("/", addVehicle);

// Get available vehicles
router.get("/available", getAvailableVehicles);


router.get("/available-now", allVehicles);

export default router;

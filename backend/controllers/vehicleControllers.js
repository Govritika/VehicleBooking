import Vehicle from "../models/Vehicle.js";
import Booking from "../models/Booking.js";

const calculateRideDurationHours = (fromPincode, toPincode) => {
  const diff = Math.abs(parseInt(fromPincode) - parseInt(toPincode));
  return Math.max(1, diff * 0.1);
};

export const addVehicle = async (req, res) => {
  try {
    const { name, capacityKg, tyres } = req.body;
    if (!name || !capacityKg || !tyres) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const vehicle = new Vehicle({ name, capacityKg, tyres });
    await vehicle.save();
    return res.status(201).json(vehicle);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getAvailableVehicles = async (req, res) => {
  try {
    const { capacityRequired, fromPincode, toPincode, startTime } = req.query;

    if (!capacityRequired || !fromPincode || !toPincode || !startTime) {
      return res.status(400).json({ error: "Missing query parameters" });
    }

    const start = new Date(startTime);
    const estimatedRideDurationHours = calculateRideDurationHours(
      fromPincode,
      toPincode
    );
    const end = new Date(
      start.getTime() + estimatedRideDurationHours * 60 * 60 * 1000
    );

    const vehicles = await Vehicle.find({
      capacityKg: { $gte: parseFloat(capacityRequired) },
    });


    const availableVehicles = [];
    for (const vehicle of vehicles) {
      const conflict = await Booking.findOne({
        vehicleId: vehicle._id,
        $or: [{ startTime: { $lt: end }, endTime: { $gt: start } }],
      });
      if (!conflict) {
        availableVehicles.push({
          ...vehicle.toObject(),
          estimatedRideDurationHours,
        });
      }
    }

    return res.status(200).json(availableVehicles);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Get all currently available vehicles (no filters)
export const allVehicles = async (req, res) => {
  try {
    const now = new Date();
    const defaultRideDurationHours = 1;
    const end = new Date(
      now.getTime() + defaultRideDurationHours * 60 * 60 * 1000
    );

    const vehicles = await Vehicle.find();
    const availableVehicles = [];

    for (const vehicle of vehicles) {
      const conflict = await Booking.findOne({
        vehicleId: vehicle._id,
        $or: [{ startTime: { $lt: end }, endTime: { $gt: now } }],
      });
      if (!conflict) availableVehicles.push(vehicle);
    }

    return res.status(200).json(availableVehicles);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

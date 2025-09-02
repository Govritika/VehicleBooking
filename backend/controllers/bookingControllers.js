import Booking from "../models/Booking.js";

export const bookVehicle = async (req, res) => {
  try {
    const {
      vehicleId,
      customerId,
      fromPincode,
      toPincode,
      startTime,
      endTime,
    } = req.body;

    const conflict = await Booking.findOne({
      vehicleId,
      status: "active",
      $or: [
        {
          startTime: { $lt: new Date(endTime) },
          endTime: { $gt: new Date(startTime) },
        },
      ],
    });

    if (conflict) {
      return res
        .status(409)
        .json({ error: "Vehicle is already booked for this time slot" });
    }

    const booking = await Booking.create({
      vehicleId,
      customerId,
      fromPincode,
      toPincode,
      startTime,
      endTime,
    });

    res.status(201).json(booking);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Booking failed" });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().populate("vehicleId");
    const formatted = bookings.map((b) => ({
      _id: b._id,
      vehicleName: b.vehicleId?.name,
      vehicleCapacity: b.vehicleId?.capacityKg,
      vehicleTyres: b.vehicleId?.tyres,
      fromPincode: b.fromPincode,
      toPincode: b.toPincode,
      startTime: b.startTime,
      endTime: b.endTime,
      customerId: b.customerId,
      status: b.status,
    }));

    res.status(200).json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Delete a booking
export const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: "Booking not found" });

    booking.status = "cancelled";
    await booking.save();

    res.json({ message: "Booking cancelled successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Cancellation failed" });
  }
};

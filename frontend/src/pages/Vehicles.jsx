import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import twoWheelerImg from "../assets/2wheeler.png";
import threeWheelerImg from "../assets/3wheeler.jpeg";
import fourWheelerImg from "../assets/4wheeler.png";
import sixWheelerImg from "../assets/6wheeler.jpeg";
import eightWheelerImg from "../assets/8wheeler.png";
import tenWheelerImg from "../assets/10wheeler.jpeg";

function generateCustomerId() {
  return "CUSTOMER|" + Math.random().toString(36).substr(2, 9);
}

const Vehicles = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { vehicles: searchedVehicles = [], searchData } = location.state || {};

  const [allVehicles, setAllVehicles] = useState([]);
  const [showSearched, setShowSearched] = useState(true);
  const [loading, setLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(null);
  const [bookedVehicles, setBookedVehicles] = useState([]);
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);

  const [processedSearchedVehicles, setProcessedSearchedVehicles] = useState(
    []
  );
  const [newVehicle, setNewVehicle] = useState({
    name: "",
    capacityKg: "",
    tyres: "",
  });

  // vehicle speeds
  const vehicleSpeed = { 2: 50, 3: 40, 4: 60, 6: 55, 8: 50, 10: 45 };

  // dummy pincode lat/lon
  const pincodes = [
    { pincode: "515110", latitude: "14.0847", longitude: "77.5887" },
    { pincode: "385340", latitude: "15.5934", longitude: "71.973" },
    { pincode: "384275", latitude: "15.5934", longitude: "76.307" },
    { pincode: "384245", latitude: "15.5934", longitude: "71.6782" },
    { pincode: "524131", latitude: "14.056631", longitude: "79.785294" },
    { pincode: "524410", latitude: "14.09985", longitude: "79.91695" },
    { pincode: "524409", latitude: "14.295", longitude: "79.7311" },
    { pincode: "845305", latitude: "26.95562", longitude: "84.66562" },
  ];

  const getVehicleImage = (tyres) => {
    switch (tyres) {
      case 2:
        return twoWheelerImg;
      case 3:
        return threeWheelerImg;
      case 4:
        return fourWheelerImg;
      case 6:
        return sixWheelerImg;
      case 8:
        return eightWheelerImg;
      case 10:
        return tenWheelerImg;
      default:
        return fourWheelerImg;
    }
  };

  const toRad = (value) => (value * Math.PI) / 180;

  const getDistanceKm = (fromPincode, toPincode) => {
    const from = pincodes.find((p) => p.pincode === fromPincode);
    const to = pincodes.find((p) => p.pincode === toPincode);
    if (!from || !to) return 0;

    const lat1 = parseFloat(from.latitude);
    const lon1 = parseFloat(from.longitude);
    const lat2 = parseFloat(to.latitude);
    const lon2 = parseFloat(to.longitude);

    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

    return (
      Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 100) / 100
    );
  };

  const calculateRideDuration = (tyres, distanceKm) => {
    const speed = vehicleSpeed[tyres] || 50;
    if (!distanceKm) return "-";
    return Math.round((distanceKm / speed) * 100) / 100;
  };

  useEffect(() => {
    if (
      searchedVehicles.length &&
      searchData?.fromPincode &&
      searchData?.toPincode
    ) {
      const updated = searchedVehicles.map((v) => {
        const distance = getDistanceKm(
          searchData.fromPincode,
          searchData.toPincode
        );
        return {
          ...v,
          estimatedRideDurationHours: calculateRideDuration(v.tyres, distance),
        };
      });
      setProcessedSearchedVehicles(updated);
    } else {
      setProcessedSearchedVehicles(searchedVehicles);
    }
  }, [searchedVehicles, searchData]);

  const fetchAllVehicles = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        "http://localhost:3000/api/vehicles/available-now"
      );
      const vehiclesWithDuration = res.data.map((v) => {
        if (searchData?.fromPincode && searchData?.toPincode) {
          const distance = getDistanceKm(
            searchData.fromPincode,
            searchData.toPincode
          );
          return {
            ...v,
            estimatedRideDurationHours: calculateRideDuration(
              v.tyres,
              distance
            ),
          };
        }
        return v;
      });
      setAllVehicles(vehiclesWithDuration);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllVehicles();
  }, []);

  const handleBooking = async (vehicleId) => {
    try {
      setBookingLoading(vehicleId);
      const bookingData = {
        vehicleId,
        customerId: generateCustomerId(),
        fromPincode: searchData?.fromPincode || "",
        toPincode: searchData?.toPincode || "",
        startTime: searchData?.startTime || new Date().toISOString(),
        endTime: new Date(
          new Date(searchData?.startTime || new Date()).getTime() +
            2 * 60 * 60 * 1000
        ).toISOString(),
      };

      const res = await axios.post(
        "http://localhost:3000/api/bookings",
        bookingData
      );

      if (res.status === 201) {
        toast.success("Booking successful!");
        setBookedVehicles((prev) => [...prev, vehicleId]);
        await fetchAllVehicles();
      }
    } catch (err) {
      if (err.response?.status === 409) {
        toast.error("Vehicle is already booked for this time slot.");
      } else {
        toast.error("Booking failed");
      }
    } finally {
      setBookingLoading(null);
    }
  };

  const handleAddVehicleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:3000/api/vehicles", {
        name: newVehicle.name,
        capacityKg: Number(newVehicle.capacityKg),
        tyres: Number(newVehicle.tyres),
      });
      setShowAddVehicleModal(false);
      setNewVehicle({ name: "", capacityKg: "", tyres: "" });
      fetchAllVehicles();
      setShowSearched(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to add vehicle.");
    }
  };

  const vehiclesToShow = showSearched ? processedSearchedVehicles : allVehicles;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 p-6">
      <div className="max-w-6xl mx-auto backdrop-blur-md bg-white/60 shadow-md rounded-2xl p-6 border border-gray-200">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => navigate("/")}
            className="px-3 py-1 rounded-md bg-gray-400/70 hover:bg-gray-500 text-white transition"
          >
            ← Back
          </button>
          <h2 className="text-2xl font-semibold text-gray-700">
            {showSearched ? "Available Vehicles" : "All Vehicles"}
          </h2>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mb-4">
          <button
            onClick={() => setShowAddVehicleModal(true)}
            className="px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white font-medium"
          >
            Add Vehicle
          </button>
          <Link to="/bookings">
            <button className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium">
              View Bookings
            </button>
          </Link>
          {showSearched ? (
            <button
              onClick={() => setShowSearched(false)}
              className="px-4 py-2 rounded-lg bg-gray-500 hover:bg-gray-600 text-white font-medium"
            >
              All Vehicles
            </button>
          ) : (
            <button
              onClick={() => setShowSearched(true)}
              className="px-4 py-2 rounded-lg bg-gray-400 hover:bg-gray-500 text-white font-medium"
            >
              Available Vehicles
            </button>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <p className="text-gray-600">Loading...</p>
        ) : vehiclesToShow.length === 0 ? (
          <p className="text-gray-600">No vehicles found.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-300 bg-white/70 backdrop-blur">
            <table className="w-full text-sm">
              <thead className="bg-gray-200 text-gray-700">
                <tr>
                  <th className="px-3 py-2 border">#</th>
                  <th className="px-3 py-2 border">Image</th>
                  <th className="px-3 py-2 border">Name</th>
                  <th className="px-3 py-2 border">Capacity</th>
                  <th className="px-3 py-2 border">Tyres</th>
                  <th className="px-3 py-2 border">Est. Duration (hrs)</th>
                  <th className="px-3 py-2 border">Action</th>
                </tr>
              </thead>
              <tbody>
                {vehiclesToShow.map((v, index) => (
                  <tr
                    key={v._id}
                    className="text-center hover:bg-gray-100 transition"
                  >
                    <td className="border px-3 py-2">{index + 1}</td>
                    <td className="border px-3 py-2">
                      <img
                        src={getVehicleImage(v.tyres)}
                        alt={`${v.tyres}-wheeler`}
                        className="w-16 h-16 object-contain mx-auto"
                      />
                    </td>
                    <td className="border px-3 py-2">{v.name}</td>
                    <td className="border px-3 py-2">{v.capacityKg}</td>
                    <td className="border px-3 py-2">{v.tyres}</td>
                    <td className="border px-3 py-2">
                      {v.estimatedRideDurationHours || "-"}
                    </td>
                    <td className="border px-3 py-2">
                      <button
                        onClick={() => handleBooking(v._id)}
                        className={`px-4 py-2 rounded-lg text-white font-medium transition ${
                          bookedVehicles.includes(v._id)
                            ? "bg-red-500 cursor-not-allowed"
                            : "bg-green-500 hover:bg-green-600"
                        }`}
                        disabled={
                          bookedVehicles.includes(v._id) ||
                          bookingLoading === v._id
                        }
                      >
                        {bookingLoading === v._id
                          ? "Booking..."
                          : bookedVehicles.includes(v._id)
                          ? "Booked"
                          : "Book Now"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add Vehicle Modal */}
        {showAddVehicleModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white/90 backdrop-blur-md p-6 rounded-xl shadow-lg w-96 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-700 mb-4">
                Add New Vehicle
              </h2>
              <form
                onSubmit={handleAddVehicleSubmit}
                className="flex flex-col gap-3"
              >
                <input
                  type="text"
                  placeholder="Vehicle Name"
                  value={newVehicle.name}
                  onChange={(e) =>
                    setNewVehicle({ ...newVehicle, name: e.target.value })
                  }
                  required
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-gray-400"
                />
                <input
                  type="number"
                  placeholder="Capacity (Kg)"
                  value={newVehicle.capacityKg}
                  onChange={(e) =>
                    setNewVehicle({ ...newVehicle, capacityKg: e.target.value })
                  }
                  required
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-gray-400"
                />
                <input
                  type="number"
                  placeholder="Tyres"
                  value={newVehicle.tyres}
                  onChange={(e) =>
                    setNewVehicle({ ...newVehicle, tyres: e.target.value })
                  }
                  required
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-gray-400"
                />
                <div className="flex justify-end gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddVehicleModal(false)}
                    className="px-4 py-2 rounded-lg bg-gray-400 text-white hover:bg-gray-500 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition"
                  >
                    Add
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default Vehicles;

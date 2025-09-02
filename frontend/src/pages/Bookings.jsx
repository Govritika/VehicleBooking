import React, { useState, useEffect } from "react";
import axios from "axios";
import Spinner from "../components/Spinner";
import { useNavigate } from "react-router-dom";

const Bookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/bookings`
      );

      const activeBookings = res.data.filter((b) => b.status === "active");

      setBookings(activeBookings);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch bookings.");
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (id) => {
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/bookings/${id}`, {
        data: { status: "cancelled" },
      });

      setBookings((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to cancel booking.");
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto bg-white/70 backdrop-blur-md shadow-lg rounded-2xl p-6 border border-gray-200">
        <button
          className="mb-6 px-4 py-2 rounded-lg bg-gray-300 hover:bg-gray-400 text-gray-700 font-medium shadow-sm transition"
          onClick={() => navigate("/")}
        >
          ← Back
        </button>

        <h1 className="text-3xl font-semibold text-gray-800 mb-6">
          Active Bookings
        </h1>

        {loading ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : error ? (
          <div className="text-red-500 text-center font-medium">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden shadow-md">
              <thead className="bg-gray-200/70 backdrop-blur-sm">
                <tr>
                  <th className="border px-3 py-2 text-sm">S. No.</th>
                  <th className="border px-3 py-2 text-sm">Vehicle</th>
                  <th className="border px-3 py-2 text-sm">Capacity</th>
                  <th className="border px-3 py-2 text-sm">Tyres</th>
                  <th className="border px-3 py-2 text-sm">From</th>
                  <th className="border px-3 py-2 text-sm">To</th>
                  <th className="border px-3 py-2 text-sm">Start Time</th>
                  <th className="border px-3 py-2 text-sm">End Time</th>
                  <th className="border px-3 py-2 text-sm">Customer</th>
                  <th className="border px-3 py-2 text-sm">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white/60 backdrop-blur-sm">
                {bookings.map((b, index) => (
                  <tr
                    key={b._id}
                    className="text-center hover:bg-gray-100/80 transition"
                  >
                    <td className="border px-3 py-2">{index + 1}</td>
                    <td className="border px-3 py-2">{b.vehicleName}</td>
                    <td className="border px-3 py-2">{b.vehicleCapacity}</td>
                    <td className="border px-3 py-2">{b.vehicleTyres}</td>
                    <td className="border px-3 py-2">{b.fromPincode}</td>
                    <td className="border px-3 py-2">{b.toPincode}</td>
                    <td className="border px-3 py-2">
                      {new Date(b.startTime).toLocaleString()}
                    </td>
                    <td className="border px-3 py-2">
                      {new Date(b.endTime).toLocaleString()}
                    </td>
                    <td className="border px-3 py-2">{b.customerId}</td>
                    <td className="border px-3 py-2">
                      <button
                        className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition shadow-sm"
                        onClick={() => cancelBooking(b._id)}
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && (
                  <tr>
                    <td colSpan="10" className="text-gray-500 py-6 text-center">
                      No active bookings found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;

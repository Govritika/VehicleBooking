import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const isValidPincodeFormat = (pincode) => /^[1-9][0-9]{5}$/.test(pincode);

const verifyIndianPincode = async (pincode) => {
  try {
    const res = await axios.get(
      `https://api.postalpincode.in/pincode/${pincode}`
    );
    return res.data && res.data[0].Status === "Success";
  } catch (err) {
    console.error("Pincode verification failed:", err.message);
    return false;
  }
};

const Home = () => {
  const [searchData, setSearchData] = useState({
    capacityRequired: "",
    fromPincode: "",
    toPincode: "",
    startTime: "",
  });

  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const { capacityRequired, fromPincode, toPincode, startTime } = searchData;

    if (!capacityRequired || !fromPincode || !toPincode || !startTime) {
      setError("All fields are required.");
      return;
    }

    if (Number(capacityRequired) <= 0) {
      setError("Capacity must be greater than zero.");
      return;
    }

    if (!isValidPincodeFormat(fromPincode)) {
      setError("Invalid FROM pincode format.");
      return;
    }
    if (!isValidPincodeFormat(toPincode)) {
      setError("Invalid TO pincode format.");
      return;
    }

    if (fromPincode === toPincode) {
      setError("FROM and TO pincodes cannot be the same.");
      return;
    }

    if (new Date(startTime) < new Date()) {
      setError("Start time must be in the future.");
      return;
    }

    try {
      const [validFrom, validTo] = await Promise.all([
        verifyIndianPincode(fromPincode),
        verifyIndianPincode(toPincode),
      ]);

      if (!validFrom) {
        setError("FROM pincode does not exist in India.");
        return;
      }
      if (!validTo) {
        setError("TO pincode does not exist in India.");
        return;
      }

      const params = {
        capacityRequired: Number(capacityRequired),
        fromPincode,
        toPincode,
        startTime: new Date(startTime).toISOString(),
      };

      const res = await axios.get(
        "http://localhost:3000/api/vehicles/available",
        { params }
      );

      navigate("/vehicles", {
        state: { vehicles: res.data, searchData: params },
      });
    } catch (err) {
      console.error("Error fetching vehicles:", err);
      toast.error("Failed to fetch vehicles. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 p-6">
      <form
        onSubmit={handleSearchSubmit}
        className="w-full max-w-md backdrop-blur-md bg-white/60 shadow-lg rounded-2xl p-6 border border-gray-200"
      >
        <h2 className="text-2xl font-semibold text-center text-gray-700 mb-6">
          Search Vehicles
        </h2>

        <div className="space-y-4">
          <input
            type="number"
            placeholder="Capacity Required (Kg)"
            value={searchData.capacityRequired}
            onChange={(e) =>
              setSearchData({ ...searchData, capacityRequired: e.target.value })
            }
            className="w-full p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 bg-white/70 placeholder-gray-500"
            required
          />

          <input
            type="text"
            placeholder="From Pincode"
            value={searchData.fromPincode}
            onChange={(e) =>
              setSearchData({ ...searchData, fromPincode: e.target.value })
            }
            className="w-full p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 bg-white/70 placeholder-gray-500"
            required
          />

          <input
            type="text"
            placeholder="To Pincode"
            value={searchData.toPincode}
            onChange={(e) =>
              setSearchData({ ...searchData, toPincode: e.target.value })
            }
            className="w-full p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 bg-white/70 placeholder-gray-500"
            required
          />

          <input
            type="datetime-local"
            value={searchData.startTime}
            onChange={(e) =>
              setSearchData({ ...searchData, startTime: e.target.value })
            }
            className="w-full p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 bg-white/70 text-gray-700"
            required
          />

          {error && (
            <p className="text-red-500 text-sm text-center font-medium">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-gray-400 to-gray-500 hover:from-gray-500 hover:to-gray-600 text-white font-semibold py-3 rounded-lg shadow-md transition-all duration-300"
          >
            Available Vehicles
          </button>
        </div>
      </form>
    </div>
  );

};

export default Home;

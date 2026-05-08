const db = require("../db");

function isValidNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

// Haversine formula: returns distance in kilometers.
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const toRadians = (deg) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

async function addSchool(req, res) {
  try {
    const { name, address, latitude, longitude } = req.body;

    if (
      !name ||
      typeof name !== "string" ||
      !address ||
      typeof address !== "string" ||
      !isValidNumber(latitude) ||
      !isValidNumber(longitude)
    ) {
      return res.status(400).json({
        message:
          "Invalid input. name/address must be non-empty strings, latitude/longitude must be valid numbers."
      });
    }

    const trimmedName = name.trim();
    const trimmedAddress = address.trim();

    if (!trimmedName || !trimmedAddress) {
      return res.status(400).json({
        message: "name and address cannot be empty."
      });
    }

    const [result] = await db.execute(
      "INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)",
      [trimmedName, trimmedAddress, latitude, longitude]
    );

    return res.status(201).json({
      message: "School added successfully.",
      schoolId: result.insertId
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to add school.",
      error: error.message
    });
  }
}

async function listSchools(req, res) {
  try {
    const userLatitude = Number(req.query.latitude);
    const userLongitude = Number(req.query.longitude);

    if (!Number.isFinite(userLatitude) || !Number.isFinite(userLongitude)) {
      return res.status(400).json({
        message: "latitude and longitude query params are required and must be valid numbers."
      });
    }

    const [rows] = await db.execute(
      "SELECT id, name, address, latitude, longitude FROM schools"
    );

    const schoolsWithDistance = rows.map((school) => {
      const distance = calculateDistanceKm(
        userLatitude,
        userLongitude,
        school.latitude,
        school.longitude
      );

      return {
        ...school,
        distance: Number(distance.toFixed(2))
      };
    });

    schoolsWithDistance.sort((a, b) => a.distance - b.distance);

    return res.status(200).json(schoolsWithDistance);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to list schools.",
      error: error.message
    });
  }
}

module.exports = {
  addSchool,
  listSchools
};

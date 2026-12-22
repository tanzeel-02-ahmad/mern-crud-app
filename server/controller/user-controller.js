import mongoose from "mongoose";
import User from "../schema/user-schema.js";
import Connection from "../database/db.js";

const ensureDbConnection = async () => {
  await Connection(process.env.DB_USERNAME, process.env.DB_PASSWORD);
};

const REQUIRED_FIELDS = ["name", "username", "email", "phone"];

const pickUserPayload = (body = {}) => {
  const payload = {};

  for (const field of REQUIRED_FIELDS) {
    if (body[field] !== undefined) {
      payload[field] =
        typeof body[field] === "string" ? body[field].trim() : body[field];
    }
  }

  return payload;
};

const getMissingFields = (payload) =>
  REQUIRED_FIELDS.filter(
    (field) =>
      typeof payload[field] !== "string" || payload[field].length === 0,
  );

const formatErrorResponse = (response, error) => {
  if (error?.code === 11000) {
    const duplicateField = Object.keys(error?.keyPattern || {})[0] || "field";
    return response
      .status(409)
      .json({ message: `A user with this ${duplicateField} already exists.` });
  }

  if (error?.name === "ValidationError" || error?.name === "CastError") {
    return response.status(400).json({ message: error.message });
  }

  console.error("Unhandled controller error:", error);
  return response.status(500).json({ message: "Internal server error." });
};

export const addUser = async (request, response) => {
  try {
    await ensureDbConnection();
    const payload = pickUserPayload(request.body);
    const missing = getMissingFields(payload);

    if (missing.length > 0) {
      return response.status(400).json({
        message: `Please fill all required fields: ${missing.join(", ")}.`,
      });
    }

    const newUser = new User(payload);
    await newUser.save();
    response.status(201).json(newUser);
  } catch (error) {
    formatErrorResponse(response, error);
  }
};

export const getUsers = async (request, response) => {
  try {
    await ensureDbConnection();
    const users = await User.find({}).sort({ _id: -1 });
    response.status(200).json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    response.status(500).json({ message: "Internal server error." });
  }
};

export const getUserById = async (request, response) => {
  const { id } = request.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user ID" });
  }

  try {
    await ensureDbConnection();
    const user = await User.findById(id);
    if (!user) {
      return response.status(404).json({ message: "User not found" });
    }
    response.status(200).json(user);
  } catch (error) {
    console.error("Error fetching user by ID:", error);
    response.status(500).json({ message: "Internal server error." });
  }
};

export const editUser = async (request, response) => {
  const { id } = request.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user ID" });
  }

  try {
    await ensureDbConnection();
    const payload = pickUserPayload(request.body);
    const missing = getMissingFields(payload);

    if (missing.length > 0) {
      return response.status(400).json({
        message: `Please fill all required fields: ${missing.join(", ")}.`,
      });
    }

    const updatedUser = await User.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });
    if (!updatedUser) {
      return response.status(404).json({ message: "User not found" });
    }
    response.status(200).json(updatedUser);
  } catch (error) {
    formatErrorResponse(response, error);
  }
};

export const deleteUser = async (request, response) => {
  const { id } = request.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user ID" });
  }

  try {
    await ensureDbConnection();
    const result = await User.deleteOne({ _id: id });
    if (result.deletedCount === 0) {
      return response.status(404).json({ message: "User not found" });
    }
    response.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    response.status(500).json({ message: "Internal server error." });
  }
};

export const deleteAllUsers = async (request, response) => {
  try {
    await ensureDbConnection();
    const result = await User.deleteMany({});
    response.status(200).json({
      message: "All users deleted successfully",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Error deleting all users:", error);
    response.status(500).json({ message: "Internal server error." });
  }
};

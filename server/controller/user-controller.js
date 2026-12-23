import mongoose from "mongoose";
import User from "../schema/user-schema.js";
import Connection from "../database/db.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{7,20}$/;

const ensureDbConnection = async () => {
  await Connection(process.env.DB_USERNAME, process.env.DB_PASSWORD);
};

const REQUIRED_FIELDS = ["name", "username", "email", "phone"];

const FIELD_MAX_LENGTHS = {
  name: 100,
  username: 40,
  email: 120,
  phone: 25,
};

const pickUserPayload = (body = {}) => {
  const payload = {};

  for (const field of REQUIRED_FIELDS) {
    if (body[field] !== undefined) {
      let value =
        typeof body[field] === "string" ? body[field].trim() : body[field];

      if (field === "email" && typeof value === "string") {
        value = value.toLowerCase();
      }

      payload[field] = value;
    }
  }

  return payload;
};

const validateUserPayload = (payload) => {
  const missing = REQUIRED_FIELDS.filter(
    (field) =>
      typeof payload[field] !== "string" || payload[field].length === 0,
  );

  if (missing.length > 0) {
    return `Please fill all required fields: ${missing.join(", ")}.`;
  }

  for (const field of REQUIRED_FIELDS) {
    const maxLen = FIELD_MAX_LENGTHS[field];
    if (payload[field].length > maxLen) {
      return `${field[0].toUpperCase()}${field.slice(1)} cannot exceed ${maxLen} characters.`;
    }
  }

  if (!EMAIL_REGEX.test(payload.email)) {
    return "Please provide a valid email address";
  }

  if (!PHONE_REGEX.test(payload.phone)) {
    return "Please provide a valid phone number";
  }

  return null;
};

const resolveDuplicateField = (error) => {
  const keyPatternField = Object.keys(error?.keyPattern || {})[0];
  if (keyPatternField) return keyPatternField;

  const keyValueField = Object.keys(error?.keyValue || {})[0];
  if (keyValueField) return keyValueField;

  const indexName = String(
    error?.index || error?.cause?.index || "",
  ).toLowerCase();
  if (indexName.includes("email")) return "email";
  if (indexName.includes("username")) return "username";

  const msg = String(error?.message || "").toLowerCase();
  if (msg.includes("email")) return "email";
  if (msg.includes("username")) return "username";

  return "field";
};

const formatErrorResponse = (response, error) => {
  if (error?.code === 11000) {
    const duplicateField = resolveDuplicateField(error);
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

const escapeRegex = (str = "") =>
  String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const addUser = async (request, response) => {
  try {
    await ensureDbConnection();
    const payload = pickUserPayload(request.body);
    const validationError = validateUserPayload(payload);

    if (validationError) {
      return response.status(400).json({ message: validationError });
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

    const rawSearch =
      typeof request.query?.search === "string"
        ? request.query.search.trim()
        : "";
    const filter = {};

    if (rawSearch) {
      const safeRegex = new RegExp(escapeRegex(rawSearch), "i");
      const orConditions = [
        { name: safeRegex },
        { username: safeRegex },
        { email: safeRegex },
        { phone: safeRegex },
      ];
      if (mongoose.Types.ObjectId.isValid(rawSearch)) {
        orConditions.push({ _id: new mongoose.Types.ObjectId(rawSearch) });
      }
      filter.$or = orConditions;
    }

    const hasPagination =
      request.query?.page !== undefined || request.query?.limit !== undefined;

    if (!hasPagination) {
      const users = await User.find(filter).sort({ createdAt: -1, _id: -1 });
      return response.status(200).json(users);
    }

    const page = Math.max(1, parseInt(request.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(request.query.limit, 10) || 20),
    );
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    return response.status(200).json({
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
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
    const validationError = validateUserPayload(payload);

    if (validationError) {
      return response.status(400).json({ message: validationError });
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
  const isConfirmed =
    request.headers["x-confirm-delete-all"] === "true" ||
    request.body?.confirm === true;

  if (!isConfirmed) {
    return response.status(400).json({
      message: "Confirmation required to delete all users.",
    });
  }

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

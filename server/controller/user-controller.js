import mongoose from "mongoose";
import User from "../schema/user-schema.js";
import Connection from "../database/db.js";

const ensureDbConnection = async () => {
  await Connection(process.env.DB_USERNAME, process.env.DB_PASSWORD);
};

export const addUser = async (request, response) => {
  try {
    await ensureDbConnection();
    const userData = request.body;
    const newUser = new User(userData);
    await newUser.save();
    response.status(201).json(newUser);
  } catch (error) {
    response.status(409).json({ message: error.message });
  }
};

export const getUsers = async (request, response) => {
  try {
    await ensureDbConnection();
    const users = await User.find({});
    response.status(200).json(users);
  } catch (error) {
    response.status(500).json({ message: error.message });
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
    response.status(500).json({ message: error.message });
  }
};

export const editUser = async (request, response) => {
  const { id } = request.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user ID" });
  }

  try {
    await ensureDbConnection();
    const updatedUser = await User.findByIdAndUpdate(id, request.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedUser) {
      return response.status(404).json({ message: "User not found" });
    }
    response.status(200).json(updatedUser);
  } catch (error) {
    response.status(409).json({ message: error.message });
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
    response.status(500).json({ message: error.message });
  }
};

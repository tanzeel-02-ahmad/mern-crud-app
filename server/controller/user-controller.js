import mongoose from "mongoose";
import User from "../schema/user-schema.js";

export const addUser = async (request, response) => {
  const userData = request.body;
  const newUser = new User(userData);

  try {
    await newUser.save();
    response.status(201).json(newUser);
  } catch (error) {
    response.status(409).json({ message: error.message });
  }
};

export const getUsers = async (request, response) => {
  try {
    const users = await User.find({});
    response.status(200).json(users);
  } catch (error) {
    response.status(404).json({ message: error.message });
  }
};

export const getUserById = async (request, response) => {
  const { id } = request.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user ID" });
  }

  try {
    const user = await User.findById(id);
    if (!user) {
      return response.status(404).json({ message: "User not found" });
    }
    response.status(200).json(user);
  } catch (error) {
    response.status(404).json({ message: error.message });
  }
};

export const editUser = async (request, response) => {
  const { id } = request.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user ID" });
  }

  try {
    const updatedUser = await User.findByIdAndUpdate(id, request.body, {
      new: true,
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
    const result = await User.deleteOne({ _id: id });
    if (result.deletedCount === 0) {
      return response.status(404).json({ message: "User not found" });
    }
    response.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    response.status(409).json({ message: error.message });
  }
};

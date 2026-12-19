import axios from "axios";

const URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

export const addUser = async (data) => {
  try {
    return await axios.post(`${URL}/add`, data);
  } catch (error) {
    throw error;
  }
};

export const getUsers = async () => {
  try {
    return await axios.get(`${URL}/all`);
  } catch (error) {
    throw error;
  }
};

export const getUserById = async (id) => {
  try {
    return await axios.get(`${URL}/${id}`);
  } catch (error) {
    throw error;
  }
};

export const editUser = async (id, user) => {
  try {
    return await axios.put(`${URL}/${id}`, user);
  } catch (error) {
    throw error;
  }
};

export const deleteUser = async (id) => {
  try {
    return await axios.delete(`${URL}/${id}`);
  } catch (error) {
    throw error;
  }
};

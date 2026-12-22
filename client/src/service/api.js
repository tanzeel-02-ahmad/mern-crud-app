import axios from "axios";

const rawUrl = process.env.REACT_APP_API_URL || "http://localhost:8000";
const URL = rawUrl.replace(/\/+$/, "");

export const addUser = (data) => axios.post(`${URL}/add`, data);

export const getUsers = () => axios.get(`${URL}/all`);

export const getUserById = (id) => axios.get(`${URL}/${id}`);

export const editUser = (id, user) => axios.put(`${URL}/${id}`, user);

export const deleteUser = (id) => axios.delete(`${URL}/${id}`);

export const deleteAllUsers = () => axios.delete(`${URL}/all`);

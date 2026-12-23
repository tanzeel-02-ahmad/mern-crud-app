import axios from "axios";

const rawUrl = process.env.REACT_APP_API_URL || "http://localhost:8000";
const URL = rawUrl.replace(/\/+$/, "");

export const addUser = (data) => axios.post(`${URL}/add`, data);

export const getUsers = (params = {}) => {
  const query = {};
  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;
  if (typeof params.search === "string" && params.search.trim()) {
    query.search = params.search.trim();
  }

  return Object.keys(query).length > 0
    ? axios.get(`${URL}/all`, { params: query })
    : axios.get(`${URL}/all`);
};

export const getUserById = (id) => axios.get(`${URL}/${id}`);

export const editUser = (id, user) => axios.put(`${URL}/${id}`, user);

export const deleteUser = (id) => axios.delete(`${URL}/${id}`);

export const deleteAllUsers = () =>
  axios.delete(`${URL}/all`, {
    headers: { "x-confirm-delete-all": "true" },
  });

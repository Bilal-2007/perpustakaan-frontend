import axios from "axios";

const API_URL = "http://localhost:5000"; // SAMAKAN PORT BACKEND

export const loginAdmin = async (username, password) => {
  const response = await axios.post(
    `${API_URL}/admin/login`,
    {
      username: username,
      password: password,
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

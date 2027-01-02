
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

export const generateResponse = async (data) => {
    const response = await api.post("/api/chat", data);
    return response.data;
};

export default api;

import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

// Set default base URL from .env
axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || "http://localhost:3000";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const navigate = useNavigate();
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [user, setUser] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [cars, setCars] = useState([]);
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [pickupLocation, setPickupLocation] = useState("");
  const currency = import.meta.env.VITE_CURRENCY || "$";

  // Set Authorization header if token is present
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`; // ✅ FIXED
      fetchUser();
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token]);

  // Fetch all cars (public)
  useEffect(() => {
    fetchCars(); // fetch cars for all users
  }, []);


  const fetchUser = async () => {
    try {
      const { data } = await axios.get("/api/user/data");
      if (data.success) {
        console.log("Fetched user data:", data.user);
        setUser(data.user);
        setIsOwner(data.user.role === "owner");
        console.log("Set isOwner to:", data.user.role === "owner");
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      toast.error("Session expired. Please log in again.");
      logout();
    }
  };

  const fetchCars = async () => {
    try {
      console.log("Fetching cars...");
      const { data } = await axios.get("/api/user/cars");
      console.log("Cars API response:", data);
      if (data.success) {
        setCars(data.cars);
        console.log("Set cars:", data.cars);
      }
    } catch (error) {
      console.error("Error fetching cars:", error);
      toast.error("Failed to load cars.");
    }
  };

  const updateUserData = (newUserData) => {
    console.log("Updating user data:", newUserData);
    setUser(newUserData);
    setIsOwner(newUserData.role === "owner");
    console.log("Set isOwner to:", newUserData.role === "owner");
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setIsOwner(false);
    localStorage.removeItem("token");
    delete axios.defaults.headers.common["Authorization"];
    toast.success("Logged out successfully");
    navigate("/");
  };

  const value = {
    axios,
    token,
    setToken,
    user,
    setUser,
    isOwner,
    setIsOwner,
    showLogin,
    setShowLogin,
    fetchUser,
    updateUserData,
    logout,
    cars,
    setCars,
    pickupLocation,
    setPickupLocation,
    pickupDate,
    setPickupDate,
    returnDate,
    setReturnDate,
    currency,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => useContext(AppContext);

import React, { useState, useEffect } from "react";
import Title from "../../components/owner/Title";
import { assets } from "../../assets/assets";
import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";

const AddCar = () => {
  const { axios, currency, user, isOwner, updateUserData } = useAppContext();
  // const currency = import.meta.env.VITE_CURRENCY;
  const [image, setImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Monitor state changes
  useEffect(() => {
    console.log("AddCar component - user changed:", user);
    console.log("AddCar component - isOwner changed:", isOwner);
  }, [user, isOwner]);
  
  const [car, setCar] = useState({
    brand: "",
    model: "",
    year: 0,
    pricePerDay: 0,
    category: "",
    transmission: "",
    fuel_type: "",
    seating_capacity: 0,
    location: "",
    description: "",
  });
  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (isLoading) return null;
    setIsLoading(true);
    
    // Debug: Check current token and headers
    console.log("Current token:", localStorage.getItem("token"));
    console.log("Current axios headers:", axios.defaults.headers.common["Authorization"]);
    console.log("Current user role:", user?.role);
    console.log("Is owner state:", isOwner);
    
    try {
      const formData = new FormData();
      formData.append("image", image);
      formData.append("carData", JSON.stringify(car));
      const { data } = await axios.post("/api/owner/add-car", formData);
      if (data.success) {
        toast.success(data.message);
        setImage(null);
        setCar({
          brand: "",
          model: "",
          year: 0,
          pricePerDay: 0,
          category: "",
          transmission: "",
          fuel_type: "",
          seating_capacity: 0,
          location: "",
          description: "",
        });
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      if (error.response?.status === 403) {
        toast.error("You need to be an owner to add cars. Please change your role to owner first.");
      } else {
        toast.error(error.response?.data?.message || error.message);
      }
    }
    finally {
      setIsLoading(false);
    }
  };
  // Check if user is an owner
  console.log("Current user:", user);
  console.log("Is owner:", isOwner);
  console.log("User role from user object:", user?.role);
  
  // Force check the token
  const currentToken = localStorage.getItem("token");
  console.log("Current token from localStorage:", currentToken);
  
  // Decode token to see what's in it
  if (currentToken) {
    try {
      const tokenParts = currentToken.split('.');
      const payload = JSON.parse(atob(tokenParts[1]));
      console.log("Decoded token payload:", payload);
      console.log("Token user ID:", payload._id);
      console.log("Current user ID:", user?._id);
      console.log("Database user ID from image: 68850c784da40779ffa72a79");
      console.log("Are they the same?", payload._id === user?._id);
    } catch (error) {
      console.log("Error decoding token:", error);
    }
  }
  
  if (!isOwner || user?.role !== "owner") {
    return (
      <div className="px-4 py-10 md:px-10 flex-1">
        <Title
          title="Access Denied"
          subTitle="You need to be an owner to add cars"
        />
        <div className="mt-6 max-w-xl">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h3 className="text-lg font-medium text-red-800 mb-2">
              Owner Access Required
            </h3>
            <p className="text-red-700 mb-4">
              To add cars to the platform, you need to change your role to "owner" first.
              <br />
              <strong>Current token role: {currentToken ? (() => {
                try {
                  const tokenParts = currentToken.split('.');
                  const payload = JSON.parse(atob(tokenParts[1]));
                  return payload.role || 'undefined';
                } catch (error) {
                  return 'error decoding';
                }
              })() : 'no token'}</strong>
            </p>
            <div className="space-y-3">
              <button
                onClick={async () => {
                  try {
                    const { data } = await axios.post("/api/owner/change-role");
                    if (data.success) {
                      // Update token and headers
                      localStorage.setItem("token", data.token);
                      axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;
                      updateUserData(data.user);
                      toast.success(data.message);
                      
                      // Verify the new token
                      console.log("New token:", data.token);
                      const tokenParts = data.token.split('.');
                      const payload = JSON.parse(atob(tokenParts[1]));
                      console.log("New token payload:", payload);
                      
                      // Force refresh to ensure everything is updated
                      setTimeout(() => {
                        window.location.reload();
                      }, 1000);
                    } else {
                      toast.error(data.message);
                    }
                  } catch (error) {
                    toast.error(error.response?.data?.message || error.message);
                  }
                }}
                className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dull transition-colors mr-3"
              >
                Change to Owner
              </button>
              
              <button
                onClick={() => {
                  localStorage.removeItem("token");
                  window.location.reload();
                }}
                className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors"
              >
                Logout & Login Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-10 md:px-10 flex-1">
      <Title
        title="Add New Car"
        subTitle="Fill in details to list a new car for booking, including pricing, availability, and car specifications. "
      />
      <form
        onSubmit={onSubmitHandler}
        className="flex flex-col gap-5 text-gray-500 text-sm mt-6 max-w-xl"
      >
        {/* Car Image */}
        <div className="flex items-center gap-2 w-full">
          <label htmlFor="car-image">
            <img
              src={image ? URL.createObjectURL(image) : assets.upload_icon}
              alt=" className='h-14 rounded cursor-pointer "
            />
            <input
              type="file"
              id="car-image"
              accept="image/*"
              hidden
              onChange={(e) => setImage(e.target.files[0])}
            />
          </label>
          <p className="text-sm text-gray-500">Upload a picture of your car</p>
        </div>
        {/* Car Brand & Model */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col w-full">
            <label>Brand</label>
            <input
              type="text"
              placeholder="e.g. BMW, Mercedes, Audi. . . "
              required
              className="px-3 py-2 mt-1 border border-borderColor rounded-md outline-none"
              value={car.brand}
              onChange={(e) => setCar({ ...car, brand: e.target.value })}
            />
          </div>

          <div className="flex flex-col w-full">
            <label>Model</label>
            <input
              type="text"
              placeholder="e.g. X5, E-Class, M4. . . "
              required
              className="px-3 py-2 mt-1 border border-borderColor rounded-md outline-none"
              value={car.model}
              onChange={(e) => setCar({ ...car, model: e.target.value })}
            />
          </div>
        </div>
        {/* Car Year, Price, Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <div className="flex flex-col w-full">
            <label>Year</label>
            <input
              type="number"
              placeholder="2025"
              required
              className="px-3 py-2 mt-1 border border-borderColor rounded-md outline-none"
              value={car.year}
              onChange={(e) => setCar({ ...car, year: e.target.value })}
            />
          </div>
          <div className="flex flex-col w-full">
            <label>Daily Price </label>
            <input
              type="number"
              placeholder="100"
              required
              className="px-3 py-2 mt-1 border border-borderColor rounded-md outline-none"
              value={car.pricePerDay}
              onChange={(e) => setCar({ ...car, pricePerDay: e.target.value })}
            />
          </div>
          <div className="flex flex-col w-full">
            <label>Category</label>
            <select
              onChange={(e) => setCar({ ...car, category: e.target.value })}
              value={car.category}
              className="px-3 py-2 mt-1 border border-borderColor rounded-md outline-none"
            >
              <option value="">Select a category</option>
              <option value="Sedan">Sedan</option>
              <option value="SUV">SUV</option>
              <option value="Van">Van</option>
            </select>
          </div>
        </div>
        {/* Car Transmission, Fuel Type, Seating Capacity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <div className="flex flex-col w-full">
            <label>Transmission</label>
            <select
              onChange={(e) => setCar({ ...car, transmission: e.target.value })}
              value={car.transmission}
              className="px-3 py-2 mt-1 border border-borderColor rounded-md outline-none"
            >
              <option value="">Select a transmission</option>
              <option value="Automatic">Automatic</option>
              <option value="Manual">Manual</option>
              <option value="Semi-Automatic">Semi-Automatic</option>
            </select>
          </div>
          <div className="flex flex-col w-full">
            <label>Fuel Type</label>
            <select
              onChange={(e) => setCar({ ...car, fuel_type: e.target.value })}
              value={car.fuel_type}
              className="px-3 py-2 mt-1 border border-borderColor rounded-md outline-none"
            >
              <option value="">Select a fuel type</option>
              <option value="Gas">Gas</option>
              <option value="Diesel">Diesel</option>
              <option value="Petrol">Petrol</option>
              <option value="Electric">Electric</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
          <div className="flex flex-col w-full">
            <label>Seating Capacity</label>
            <input
              type="number"
              placeholder="4"
              required
              className="px-3 py-2 mt-1 border border-borderColor rounded-md outline-none"
              value={car.seating_capacity}
              onChange={(e) =>
                setCar({ ...car, seating_capacity: e.target.value })
              }
            />
          </div>
        </div>
        {/* Car Location*/}
        <div className="flex flex-col w-full">
          <label>Location</label>
          <select
            onChange={(e) => setCar({ ...car, location: e.target.value })}
            value={car.location}
            className="px-3 py-2 mt-1 border border-borderColor rounded-md outline-none"
          >
            <option value="">Select a location</option>
            <option value="Surat">Surat</option>
            <option value="Ahmedabad">Ahmedabad</option>
            <option value="Rajkot">Rajkot</option>
            <option value="Amreli">Amreli</option>
          </select>
        </div>
        {/* Car Description */}
        <div className="flex flex-col w-full">
          <label>Description</label>
          <textarea
            rows={5}
            placeholder="e.g. A luxurious SUV with a spacious interior and a powerful engine. "
            required
            className="px-3 py-2 mt-1 border border-borderColor rounded-md outline-none"
            value={car.description}
            onChange={(e) => setCar({ ...car, description: e.target.value })}
          ></textarea>
        </div>
        <button 
          type="submit"
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2.5 mt-4 bg-primary text-white rounded-md font-medium w-max cursor-pointer disabled:opacity-50"
        >
          <img src={assets.tick_icon} alt="" />
          {isLoading ? 'Listing...' : 'List Your Car'}
        </button>
      </form>
    </div>
  );
};

export default AddCar;

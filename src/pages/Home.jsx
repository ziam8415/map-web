import React from "react";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="h-screen w-full flex flex-col justify-center items-center bg-gray-100 dark:bg-gray-900">
      {/* Logo */}
      <img
        src="https://i.ibb.co/yBVq2kxx/free-location-map-icon-2956-thumb.png"
        alt="Map Logo"
        className="w-32 h-32 mb-6 sm:w-40 sm:h-40"
      />

      {/* Button */}
      <Link
        to="/map"
        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white text-lg font-semibold rounded-lg shadow-md transition"
      >
        Go to Map
      </Link>
    </div>
  );
}

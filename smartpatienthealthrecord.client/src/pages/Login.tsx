import { useState } from "react";
import { login } from "../services/authService";
import { Link } from "react-router-dom";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const response = await login({
        username,
        password,
      });

      // Temporary until JWT is implemented
      localStorage.setItem("token", response.data);

      alert("Login Successful");

      window.location.href = "/dashboard";
    } catch (error) {
      alert("Invalid Username or Password");
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 flex justify-center items-center">

      <div className="bg-white shadow-xl rounded-2xl w-[900px] flex overflow-hidden">

        {/* Left Side */}

        <div className="w-1/2 bg-blue-700 text-white p-10 flex flex-col justify-center">

          <h1 className="text-4xl font-bold">
            Smart Patient
          </h1>

          <h2 className="text-3xl font-semibold mt-2">
            Health Record
          </h2>

          <p className="mt-6 text-blue-100">
            Securely manage patient records,
            prescriptions,
            laboratory reports,
            and AI clinical summaries.
          </p>

        </div>

        {/* Right Side */}

        <div className="w-1/2 p-10">

          <h2 className="text-3xl font-bold mb-8">
            Login
          </h2>

          <input
            className="w-full border rounded-lg p-3 mb-5"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="password"
            className="w-full border rounded-lg p-3 mb-5"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={handleLogin}
            className="w-full bg-blue-700 text-white rounded-lg p-3 hover:bg-blue-800"
          >
            Login
          </button>

          <p className="mt-5 text-center">
            Don't have an account?

            <Link
              to="/register"
              className="text-blue-700 font-semibold ml-2"
            >
              Register
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
}
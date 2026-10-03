import { useState } from "react";
import { login } from "../services/authService";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      const response = await login({ username, password });
      const session = response.data;
      localStorage.setItem("token", session.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          userId: session.userId,
          username: session.username,
          role: session.role,
        })
      );

      if (session.role === "Patient") {
        navigate("/dashboard", { replace: true });
      } else if (session.role === "Doctor") {
        navigate("/doctor-dashboard", { replace: true });
      } else if (session.role === "Hospital") {
        navigate("/hospital-dashboard", { replace: true });
      } else {
        setError(`${session.role} dashboard is not available yet.`);
      }
    } catch {
      setError("Invalid username or password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 flex justify-center items-center">
      <div className="bg-white shadow-xl rounded-2xl w-[900px] flex overflow-hidden">
        {/* Left Side */}
        <div className="w-1/2 bg-blue-700 text-white p-10 flex flex-col justify-center">
          <h1 className="text-4xl font-bold">Smart Patient</h1>
          <h2 className="text-3xl font-semibold mt-2">Health Record</h2>
          <p className="mt-6 text-blue-100">
            Securely manage patient records, prescriptions, laboratory reports,
            and AI clinical summaries.
          </p>
        </div>

        {/* Right Side */}
        <div className="w-1/2 p-10">
          <h2 className="text-3xl font-bold mb-8">Login</h2>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <input
                className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleLogin();
                  }
                }}
              />
            </div>

            <div>
              <input
                type="password"
                className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleLogin();
                  }
                }}
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-700 text-white rounded-lg p-3 hover:bg-blue-800 disabled:opacity-50 transition font-semibold cursor-pointer"
            >
              {isSubmitting ? "Signing in..." : "Login"}
            </button>
          </form>

          <p className="mt-5 text-center">
            Don't have an account?
            <Link to="/register" className="text-blue-700 font-semibold ml-2">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}


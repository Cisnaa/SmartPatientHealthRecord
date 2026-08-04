import { useState } from "react";

interface Props {
  previewData: {
    name: string;
    role: string;
  };
  setPreviewData: React.Dispatch<
    React.SetStateAction<{
      name: string;
      role: string;
    }>
  >;
}

export default function DoctorForm({
  previewData,
  setPreviewData,
}: Props) {
  const [formData, setFormData] = useState({
    fullName: "",
    medicalRegistrationNo: "",
    aadhaar: "",
    specialization: "",
    hospitalName: "",
    phone: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    if (name === "fullName") {
      setPreviewData({
        ...previewData,
        name: value,
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    console.log(formData);

    // API Call Later
  };

  return (
  <form onSubmit={handleSubmit} className="space-y-6">

    <h2 className="text-2xl font-bold text-blue-700">
      Doctor Registration
    </h2>

    <div className="grid grid-cols-2 gap-4">

      <input
        type="text"
        name="fullName"
        placeholder="Full Name"
        value={formData.fullName}
        onChange={handleChange}
        required
        className="border rounded-xl p-3"
      />

      <input
        type="text"
        name="medicalRegistrationNo"
        placeholder="Medical Registration Number"
        value={formData.medicalRegistrationNo}
        onChange={handleChange}
        required
        className="border rounded-xl p-3"
      />

      <input
        type="text"
        name="aadhaar"
        placeholder="Aadhaar Number"
        value={formData.aadhaar}
        onChange={handleChange}
        required
        className="border rounded-xl p-3"
      />

      <input
        type="text"
        name="specialization"
        placeholder="Specialization"
        value={formData.specialization}
        onChange={handleChange}
        required
        className="border rounded-xl p-3"
      />

      <input
        type="text"
        name="hospitalName"
        placeholder="Hospital Name"
        value={formData.hospitalName}
        onChange={handleChange}
        required
        className="border rounded-xl p-3"
      />

      <input
        type="tel"
        name="phone"
        placeholder="Phone Number"
        value={formData.phone}
        onChange={handleChange}
        required
        className="border rounded-xl p-3"
      />

      <input
        type="email"
        name="email"
        placeholder="Email"
        value={formData.email}
        onChange={handleChange}
        required
        className="border rounded-xl p-3"
      />

      <input
        type="text"
        name="username"
        placeholder="Username"
        value={formData.username}
        onChange={handleChange}
        required
        className="border rounded-xl p-3"
      />

      <input
        type="password"
        name="password"
        placeholder="Password"
        value={formData.password}
        onChange={handleChange}
        required
        className="border rounded-xl p-3"
      />

      <input
        type="password"
        name="confirmPassword"
        placeholder="Confirm Password"
        value={formData.confirmPassword}
        onChange={handleChange}
        required
        className="border rounded-xl p-3"
      />

    </div>

    <button
      type="submit"
      className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 rounded-xl transition"
    >
      Register
    </button>

  </form>
);
}
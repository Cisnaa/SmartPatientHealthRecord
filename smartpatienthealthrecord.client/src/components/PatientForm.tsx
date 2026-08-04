import { useState } from "react";
import { register } from "../services/authService";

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

export default function PatientForm({
  previewData,
  setPreviewData,
}: Props) {
  const [formData, setFormData] = useState({
    fullName: "",
    aadhaar: "",
    dob: "",
    gender: "",
    occupation: "",
    bloodGroup: "",
    phone: "",
    email: "",
    address: "",
    username: "",
    password: "",
    confirmPassword: "",
    emergencyContact: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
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

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (formData.password !== formData.confirmPassword) {
    alert("Passwords do not match");
    return;
  }

  try {
    await register({
      role: "Patient",
      username: formData.username,
      password: formData.password,
      email: formData.email,

      fullName: formData.fullName,
      aadhaarNumber: formData.aadhaar,
      gender: formData.gender,
      dob: formData.dob,
      occupation: formData.occupation,
      bloodGroup: formData.bloodGroup,
      phone: formData.phone,
      address: formData.address,
      emergencyContact: formData.emergencyContact,
    });

    alert("Registration Successful!");

    setFormData({
      fullName: "",
      aadhaar: "",
      dob: "",
      gender: "",
      occupation: "",
      bloodGroup: "",
      phone: "",
      email: "",
      address: "",
      username: "",
      password: "",
      confirmPassword: "",
      emergencyContact: "",
    });

  } catch (error: any) {

    alert(error.response?.data || "Registration Failed");

  }
};

  return (
  <form onSubmit={handleSubmit} className="space-y-6">

    <h2 className="text-2xl font-bold text-blue-700">
      Patient Registration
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
        name="aadhaar"
        placeholder="Aadhaar Number"
        value={formData.aadhaar}
        onChange={handleChange}
        required
        className="border rounded-xl p-3"
      />

      <input
        type="date"
        name="dob"
        value={formData.dob}
        onChange={handleChange}
        required
        className="border rounded-xl p-3"
      />

      <select
        name="gender"
        value={formData.gender}
        onChange={handleChange}
        className="border rounded-xl p-3"
      >
        <option value="">Gender</option>
        <option>Male</option>
        <option>Female</option>
        <option>Other</option>
      </select>

      <input
        type="text"
        name="occupation"
        placeholder="Occupation"
        value={formData.occupation}
        onChange={handleChange}
        className="border rounded-xl p-3"
      />

      <select
        name="bloodGroup"
        value={formData.bloodGroup}
        onChange={handleChange}
        className="border rounded-xl p-3"
      >
        <option value="">Blood Group</option>
        <option>A+</option>
        <option>A-</option>
        <option>B+</option>
        <option>B-</option>
        <option>AB+</option>
        <option>AB-</option>
        <option>O+</option>
        <option>O-</option>
      </select>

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

    </div>

    <textarea
      name="address"
      placeholder="Address"
      value={formData.address}
      onChange={handleChange}
      rows={3}
      className="w-full border rounded-xl p-3"
    />

    <div className="grid grid-cols-2 gap-4">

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

      <input
        type="text"
        name="emergencyContact"
        placeholder="Emergency Contact"
        value={formData.emergencyContact}
        onChange={handleChange}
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
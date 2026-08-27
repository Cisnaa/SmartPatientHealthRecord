import { useState } from "react";
import { Link } from "react-router-dom";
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

export default function DoctorForm({
  previewData,
  setPreviewData,
}: Props) {
  const [form, setForm] = useState({
    fullName: "",
    medicalRegistrationNumber: "",
    specialization: "",
    hospitalCode: "",
    phone: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });

  const [displayId, setDisplayId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const change = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "hospitalCode"
          ? value.toUpperCase()
          : value,
    }));

    if (name === "fullName") {
      setPreviewData({
        ...previewData,
        name: value,
      });
    }
  };

  const submit = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    if (!form.hospitalCode.trim()) {
      alert("Hospital Code is required.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await register({
        role: "Doctor",

        fullName: form.fullName.trim(),
        medicalRegistrationNumber:
          form.medicalRegistrationNumber.trim(),
        specialization: form.specialization.trim(),
        hospitalCode: form.hospitalCode.trim(),

        phone: form.phone.trim(),
        email: form.email.trim(),
        username: form.username.trim(),
        password: form.password,
      });

      setDisplayId(response.data.displayId);
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.response?.data ||
        "Doctor registration failed.";

      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (displayId) {
    return <Success displayId={displayId} />;
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-6"
    >
      <h2 className="text-2xl font-bold text-blue-700">
        Doctor Registration
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

        <input
          required
          name="fullName"
          placeholder="Full Name"
          value={form.fullName}
          onChange={change}
          className="rounded-xl border p-3"
        />

        <input
          required
          name="medicalRegistrationNumber"
          placeholder="Medical Registration Number"
          value={form.medicalRegistrationNumber}
          onChange={change}
          className="rounded-xl border p-3"
        />

        <input
          required
          name="specialization"
          placeholder="Specialization"
          value={form.specialization}
          onChange={change}
          className="rounded-xl border p-3"
        />

        {/* Hospital Code */}
        <div>
          <input
            required
            name="hospitalCode"
            placeholder="Hospital Code (e.g. HOS-00001)"
            value={form.hospitalCode}
            onChange={change}
            className="w-full rounded-xl border p-3"
          />

          <p className="mt-1 text-xs text-gray-500">
            Enter the Hospital Code provided by the hospital.
          </p>
        </div>

        <input
          required
          name="phone"
          placeholder="Phone Number"
          value={form.phone}
          onChange={change}
          className="rounded-xl border p-3"
        />

        <input
          required
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={change}
          className="rounded-xl border p-3"
        />

        <input
          required
          name="username"
          placeholder="Username"
          value={form.username}
          onChange={change}
          className="rounded-xl border p-3"
        />

        <input
          required
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={change}
          className="rounded-xl border p-3"
        />

        <input
          required
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          value={form.confirmPassword}
          onChange={change}
          className="rounded-xl border p-3 md:col-span-2"
        />

      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-blue-700 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting
          ? "Registering..."
          : "Register"}
      </button>
    </form>
  );
}

function Success({
  displayId,
}: {
  displayId: string;
}) {
  return (
    <div className="space-y-5 text-center">

      <h2 className="text-2xl font-bold text-blue-700">
        Registration Successful!
      </h2>

      <p className="text-gray-600">
        Your Doctor ID:
      </p>

      <p className="text-3xl font-bold text-blue-700">
        {displayId}
      </p>

      <Link
        to="/login"
        className="inline-block rounded-xl bg-blue-700 px-6 py-3 text-white hover:bg-blue-800"
      >
        Go to Login
      </Link>

    </div>
  );
}
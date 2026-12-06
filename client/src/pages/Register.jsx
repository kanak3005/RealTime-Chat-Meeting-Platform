//Purpose: Sign-up form: naam, email, password. Login jaisa structure. Server ka 409 ("email already in use") seedha email field ke neeche dikhta hai, baaki validation errors unki apni fields par. Success par GuestRoute user ko dashboard bhej deta hai.
import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button.jsx";
import Input from "../components/ui/Input.jsx";
import useAuth from "../hooks/useAuth.js";
import useToast from "../hooks/useToast.js";
import { splitApiError } from "../utils/apiErrors";
import { hasErrors, validateRegisterForm } from "../utils/validation";

const FIELDS = ["name", "email", "password"];

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validateRegisterForm(values);
    setErrors(found);
    if (hasErrors(found)) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      await register(values);
      toast.success("Account created. Welcome to MeetSphere");
    } catch (error) {
      if (error.status === 409) {
        setErrors({ email: error.message });
      } else {
        const { fieldErrors, formError } = splitApiError(error, FIELDS);
        setErrors(fieldErrors);
        setSubmitError(formError);
      }
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">
        Create your account
      </h1>
      <p className="mt-1 text-sm text-charcoal/70">
        It takes less than a minute.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <Input
          label="Full name"
          name="name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          placeholder="Kanak Sharma"
          autoComplete="name"
        />
        <Input
          label="Email"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          placeholder="you@example.com"
          autoComplete="email"
        />
        <Input
          label="Password"
          name="password"
          type="password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          hint="At least 8 characters"
          placeholder="Choose a password"
          autoComplete="new-password"
        />
        {submitError && (
          <p
            role="alert"
            className="rounded-xl bg-terracotta/10 px-3 py-2 text-sm text-terracotta-dark"
          >
            {submitError}
          </p>
        )}
        <Button type="submit" loading={submitting} className="w-full">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-charcoal/70">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-terracotta-dark hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
//Purpose: Login form. Pehle local validation (validateLoginForm), phir useAuth().login se asli backend call. Server ke field errors (errors[{field,message}]) us field ke neeche dikhte hain, baaki errors form ke upar. Success par navigate() nahi hota, kyunki user set hote hi GuestRoute khud redirect kar deta hai.
import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button.jsx";
import Input from "../components/ui/Input.jsx";
import useAuth from "../hooks/useAuth.js";
import useToast from "../hooks/useToast.js";
import { splitApiError } from "../utils/apiErrors";
import { hasErrors, validateLoginForm } from "../utils/validation";

const FIELDS = ["email", "password"];

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState({ email: "", password: "" });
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
    const found = validateLoginForm(values);
    setErrors(found);
    if (hasErrors(found)) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      await login(values);
      toast.success("Welcome back");
    } catch (error) {
      const { fieldErrors, formError } = splitApiError(error, FIELDS);
      setErrors(fieldErrors);
      setSubmitError(formError);
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Welcome back</h1>
      <p className="mt-1 text-sm text-charcoal/70">
        Log in to start or join a meeting.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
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
          placeholder="Your password"
          autoComplete="current-password"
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
          Log in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-charcoal/70">
        New to MeetSphere?{" "}
        <Link
          to="/register"
          className="font-semibold text-terracotta-dark hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
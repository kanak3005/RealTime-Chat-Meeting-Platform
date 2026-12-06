//Purpose: AuthContext ko padhta hai. Components mein const { user, logout } = useAuth() wahi rahta hai, bas ab data asli backend se aata hai. AuthProvider ke bahar use karoge to turant error aayega, taaki galti chhup na jaye.
import { useContext } from "react";
import { AuthContext } from "../context/authContext.js";

export default function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return context;
}
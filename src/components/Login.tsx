import { useState } from "react";
import { auth, db } from "../firebase";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [resetSent, setResetSent] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const u = result.user;
      await setDoc(
        doc(db, "users", u.uid),
        { uid: u.uid, email: u.email, displayName: u.displayName || email.split("@")[0] },
        { merge: true }
      );
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function handleForgot() {
    if (!email) return setError("Enter your email first");
    setError("");
    try {
      await sendPasswordResetEmail(auth, email);
      setResetSent(true);
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-200">Sign In</h2>
      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        {error && <p className="text-red-400 text-sm text-center bg-red-900/30 px-3 py-2 rounded-lg">{error}</p>}
        {resetSent && <p className="text-green-400 text-sm text-center bg-green-900/30 px-3 py-2 rounded-lg">Password reset email sent!</p>}
        <input
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="bg-gray-800 text-gray-200 placeholder-gray-500 px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-gray-700 transition-all"
        />
        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="bg-gray-800 text-gray-200 placeholder-gray-500 px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-gray-700 transition-all"
        />
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 rounded-xl transition-colors"
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={handleForgot}
          className="text-sm text-indigo-400 hover:text-indigo-300"
        >
          Forgot password?
        </button>
      </form>
    </div>
  );
}

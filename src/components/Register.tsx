import { useState } from "react";
import { auth, db } from "../firebase";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setError("Passwords do not match");
    setError("");
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const u = cred.user;
      await updateProfile(u, { displayName: name });
      await setDoc(doc(db, "users", u.uid), {
        uid: u.uid,
        email: u.email,
        displayName: name,
      });
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-200">Create Account</h2>
      <form onSubmit={handleRegister} className="flex flex-col gap-4">
        {error && <p className="text-red-400 text-sm text-center bg-red-900/30 px-3 py-2 rounded-lg">{error}</p>}
        <input
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="bg-gray-800 text-gray-200 placeholder-gray-500 px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-gray-700 transition-all"
        />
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
        <input
          placeholder="Confirm Password"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="bg-gray-800 text-gray-200 placeholder-gray-500 px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-gray-700 transition-all"
        />
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 rounded-xl transition-colors"
        >
          Create Account
        </button>
      </form>
    </div>
  );
}

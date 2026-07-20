import { onAuthStateChanged, type User } from "firebase/auth";
import { useEffect, useState } from "react";
import Chat from "./components/Chat";
import Login from "./components/Login";
import Register from "./components/Register";
import { auth } from "./firebase";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLogin, setShowLogin] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-gray-200 px-4">
        {showLogin ? (
          <>
            <Login />
            <p className="mt-4 text-gray-400">
              Don't have an account?{" "}
              <button
                onClick={() => setShowLogin(false)}
                className="text-indigo-500 hover:text-indigo-400 font-medium"
              >
                Register
              </button>
            </p>
          </>
        ) : (
          <>
            <Register />
            <p className="mt-4 text-gray-400">
              Already have an account?{" "}
              <button
                onClick={() => setShowLogin(true)}
                className="text-indigo-500 hover:text-indigo-400 font-medium"
              >
                Login
              </button>
            </p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-900 text-gray-200">
      <div className="flex flex-1 overflow-hidden">
        <Chat user={user} />
      </div>
    </div>
  );
}

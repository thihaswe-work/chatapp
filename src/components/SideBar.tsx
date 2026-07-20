import { signOut, type User } from "firebase/auth";
import { auth } from "../firebase";
import { seedData } from "../seed";

export default function Sidebar({
  users,
  user,
  selectedUser,
  setSelectedUser,
  unreadPublic,
  unreadPrivate,
}: {
  users: any[];
  user: User;
  selectedUser: any;
  setSelectedUser: any;
  unreadPublic?: number;
  unreadPrivate?: Record<string, number>;
}) {
  const currentUserData = users.find((u) => u.uid === user.uid);

  return (
    <div className="w-60 flex flex-col justify-between bg-gray-900 text-gray-200 p-4 border-r border-gray-700 lg:h-screen">
      <div>
        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center text-white text-lg font-semibold">
            {currentUserData?.displayName
              ? currentUserData.displayName[0].toUpperCase()
              : "U"}
          </div>
          <span className="font-semibold text-gray-100">
            {currentUserData?.displayName || user.email}
          </span>
        </div>

        <button
          onClick={() => setSelectedUser(null)}
          className={`relative w-full text-left flex items-center gap-2 py-2 px-3 rounded-lg transition-colors mb-4 ${
            selectedUser === null
              ? "bg-indigo-500 text-white shadow-lg"
              : "hover:bg-gray-700 text-gray-200"
          }`}
        >
          {selectedUser === null && (
            <span className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-400 rounded-tr-lg rounded-br-lg"></span>
          )}
          <span className="flex-1">Public Chat</span>
          {unreadPublic && unreadPublic > 0 && !selectedUser ? null : unreadPublic && unreadPublic > 0 ? (
            <span className="bg-indigo-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{unreadPublic}</span>
          ) : null}
        </button>

        <h3 className="mt-4 mb-2 font-semibold text-gray-400 uppercase text-xs tracking-wide">
          Users
        </h3>
        <ul className="flex flex-col gap-2 overflow-y-auto max-h-[60vh] pr-1">
          {users
            .filter((u) => u.uid !== user.uid)
            .map((u) => {
              const isActive = selectedUser?.uid === u.uid;
              const badge = unreadPrivate?.[u.uid] || 0;
              return (
                <li key={u.uid} className="relative">
                  <button
                    onClick={() => setSelectedUser(u)}
                    className={`relative w-full flex items-center gap-2 py-2 px-3 rounded-lg transition-colors ${
                      isActive
                        ? "bg-indigo-500 text-white shadow-lg"
                        : "hover:bg-gray-700 text-gray-200"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-400 rounded-tr-lg rounded-br-lg"></span>
                    )}
                    <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-sm text-gray-300 flex-shrink-0">
                      {u.displayName ? u.displayName[0].toUpperCase() : "U"}
                    </div>
                    <span className="truncate flex-1">{u.displayName || u.email}</span>
                    {badge > 0 && (
                      <span className="bg-indigo-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{badge}</span>
                    )}
                  </button>
                </li>
              );
            })}
        </ul>
      </div>

      <div className="flex flex-col gap-2">
        <button
          onClick={seedData}
          className="bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs px-4 py-2 rounded-lg transition-colors"
        >
          Seed Test Data
        </button>
        <button
          onClick={() => signOut(auth)}
          className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-full transition-colors shadow-md"
        >
          Logout
        </button>
      </div>
    </div>
  );
}

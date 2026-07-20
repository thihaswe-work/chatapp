import { useState } from "react";

export default function ChatInput({ onSend }: { onSend: (text: string) => Promise<void> }) {
  const [value, setValue] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = value.trim();
    if (!text) return;
    await onSend(text);
    setValue("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex gap-2 p-3 border-t border-gray-700 bg-gray-900/80 backdrop-blur-sm shrink-0"
    >
      <input
        type="text"
        placeholder="Type a message..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="flex-1 min-w-0 bg-gray-800 text-gray-200 placeholder-gray-500 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-gray-700 transition-all"
      />
      <button
        type="submit"
        className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors shrink-0"
      >
        Send
      </button>
    </form>
  );
}

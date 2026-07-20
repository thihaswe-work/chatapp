export default function NewMessagesIndicator({
  count,
  onClick,
}: {
  count: number;
  onClick: () => void;
}) {
  if (count <= 0) return null;
  return (
    <div className="flex justify-center -mt-1 mb-1 relative z-10">
      <button
        onClick={onClick}
        className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-4 py-1.5 rounded-full shadow-lg transition-colors"
      >
        {count} new message{count > 1 ? "s" : ""} ↓
      </button>
    </div>
  );
}

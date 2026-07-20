export function formatTime(ts: any) {
  if (!ts?.toDate) return "";
  const d = ts.toDate();
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function MessageItem({
  text,
  isMine,
  senderName,
  createdAt,
}: {
  text: string;
  isMine: boolean;
  senderName?: string;
  createdAt: any;
}) {
  return (
    <div className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}>
      {!isMine && senderName && (
        <div className="flex items-center gap-2 mb-1 px-1">
          <span className="text-xs font-medium text-gray-400">{senderName}</span>
          <span className="text-[10px] text-gray-600">{formatTime(createdAt)}</span>
        </div>
      )}
      {isMine && (
        <span className="text-[10px] text-gray-600 mb-1 px-1">{formatTime(createdAt)}</span>
      )}
      <div
        className={`px-4 py-2.5 max-w-[85%] md:max-w-md break-words leading-relaxed text-sm ${
          isMine
            ? "bg-indigo-600 text-white rounded-2xl rounded-tr-sm"
            : "bg-gray-800 text-gray-200 rounded-2xl rounded-tl-sm"
        }`}
      >
        {text}
      </div>
      {!isMine && !senderName && (
        <span className="text-[10px] text-gray-600 mt-1 px-1">{formatTime(createdAt)}</span>
      )}
    </div>
  );
}

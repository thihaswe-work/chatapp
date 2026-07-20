import MessageItem from "./MessageItem";

export default function MessageList({
  messages,
  hasMore,
  loadingOlder,
  onLoadEarlier,
  scrollRef,
  bottomRef,
  onScroll,
  isMine,
  getSenderName,
  getText,
}: {
  messages: any[];
  hasMore: boolean;
  loadingOlder: boolean;
  onLoadEarlier: () => void;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  bottomRef: React.RefObject<HTMLDivElement | null>;
  onScroll: () => void;
  isMine: (msg: any) => boolean;
  getSenderName: (msg: any) => string | undefined;
  getText: (msg: any) => string;
}) {
  return (
    <div
      ref={scrollRef}
      onScroll={onScroll}
      className="flex-1 overflow-y-auto px-4 py-3 space-y-3"
    >
      {hasMore && (
        <div className="flex justify-center py-2">
          <button
            onClick={onLoadEarlier}
            disabled={loadingOlder}
            className="text-xs text-indigo-400 hover:text-indigo-300 disabled:text-gray-600 transition-colors bg-gray-800/50 px-4 py-2 rounded-lg"
          >
            {loadingOlder ? "Loading..." : "Load Earlier"}
          </button>
        </div>
      )}

      {messages.map((m, i) => (
        <MessageItem
          key={m.id || i}
          text={getText(m)}
          isMine={isMine(m)}
          senderName={getSenderName(m)}
          createdAt={m.createdAt}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}

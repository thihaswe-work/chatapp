import { useEffect } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import type { User } from "firebase/auth";
import { useScrollManager } from "../hooks/useScrollManager";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import NewMessagesIndicator from "./NewMessagesIndicator";
import ChatInput from "./ChatInput";

export default function PublicChat({
  user,
  messages,
  hasMore,
  loadingOlder,
  onLoadOlder,
  onToggleSidebar,
}: {
  user: User;
  messages: any[];
  hasMore: boolean;
  loadingOlder: boolean;
  onLoadOlder: () => void;
  onToggleSidebar: () => void;
}) {
  const sm = useScrollManager();

  async function handleSend(text: string) {
    sm.forceScrollRef.current = true;
    await addDoc(collection(db, "messages"), {
      message: text,
      userId: user.uid,
      userName: user.displayName || user.email,
      createdAt: serverTimestamp(),
    });
  }

  useEffect(() => {
    if (messages.length === 0) return;
    const last = messages[messages.length - 1];
    sm.onMessageEffect(last, last.userId === user.uid);
  }, [messages, user.uid, sm.onMessageEffect]);

  function loadEarlier() {
    sm.saveScrollPosition();
    onLoadOlder();
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      <sm.ScrollRestore loadingOlder={loadingOlder} />
      <ChatHeader title="Public Chat" subtitle="Everyone in this room" onToggleSidebar={onToggleSidebar} />
      <MessageList
        messages={messages}
        hasMore={hasMore}
        loadingOlder={loadingOlder}
        onLoadEarlier={loadEarlier}
        scrollRef={sm.scrollRef}
        bottomRef={sm.bottomRef}
        onScroll={sm.handleScroll}
        isMine={(m) => m.userId === user.uid}
        getSenderName={(m) => m.userName}
        getText={(m) => m.message}
      />
      <NewMessagesIndicator count={sm.newMsgCount} onClick={sm.scrollToBottom} />
      <ChatInput onSend={handleSend} />
    </div>
  );
}

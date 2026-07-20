import { useEffect } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import type { User } from "firebase/auth";
import { useScrollManager } from "../hooks/useScrollManager";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import NewMessagesIndicator from "./NewMessagesIndicator";
import ChatInput from "./ChatInput";

export default function PrivateChat({
  user,
  selectedUser,
  privateMessages,
  hasMore,
  loadingOlder,
  onLoadOlder,
  onToggleSidebar,
}: {
  user: User;
  selectedUser: any;
  privateMessages: any[];
  hasMore: boolean;
  loadingOlder: boolean;
  onLoadOlder: () => void;
  onToggleSidebar: () => void;
}) {
  const sm = useScrollManager();

  async function handleSend(text: string) {
    sm.forceScrollRef.current = true;
    const chatId = [user.uid, selectedUser.uid].sort().join("_");
    await addDoc(collection(db, "privateChats", chatId, "messages"), {
      text,
      from: user.uid,
      to: selectedUser.uid,
      createdAt: serverTimestamp(),
    });
  }

  useEffect(() => {
    if (privateMessages.length === 0) return;
    const last = privateMessages[privateMessages.length - 1];
    sm.onMessageEffect(last, last.from === user.uid);
  }, [privateMessages, user.uid, sm.onMessageEffect]);

  function loadEarlier() {
    sm.saveScrollPosition();
    onLoadOlder();
  }

  const displayName = selectedUser.displayName || selectedUser.email || "User";

  return (
    <div className="flex-1 flex flex-col h-full">
      <sm.ScrollRestore loadingOlder={loadingOlder} />
      <ChatHeader
        title={displayName}
        subtitle="Private conversation"
        onToggleSidebar={onToggleSidebar}
        avatar={
          <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-sm font-semibold text-gray-300 shrink-0">
            {displayName[0].toUpperCase()}
          </div>
        }
      />
      <MessageList
        messages={privateMessages}
        hasMore={hasMore}
        loadingOlder={loadingOlder}
        onLoadEarlier={loadEarlier}
        scrollRef={sm.scrollRef}
        bottomRef={sm.bottomRef}
        onScroll={sm.handleScroll}
        isMine={(m) => m.from === user.uid}
        getSenderName={() => undefined}
        getText={(m) => m.text}
      />
      <NewMessagesIndicator count={sm.newMsgCount} onClick={sm.scrollToBottom} />
      <ChatInput onSend={handleSend} />
    </div>
  );
}

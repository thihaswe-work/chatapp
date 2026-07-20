import { useCallback, useEffect, useRef, useState } from "react";
import { type User } from "firebase/auth";
import { collection, query, orderBy, onSnapshot, limit, startAfter, getDocs, where } from "firebase/firestore";
import { db } from "../firebase";

import Sidebar from "./SideBar";
import PublicChat from "./PublicChat";
import PrivateChat from "./PrivateChat";

const PAGE_SIZE = 25;

export default function Chat({ user }: { user: User }) {
  const [users, setUsers] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [privateMessages, setPrivateMessages] = useState<any[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [privateHasMore, setPrivateHasMore] = useState(true);
  const [privateLoadingOlder, setPrivateLoadingOlder] = useState(false);
  const latestRef = useRef<any>(null);
  const latestPrivateRef = useRef<any>(null);
  const lastDocRef = useRef<any>(null);
  const lastPrivateDocRef = useRef<any>(null);
  const initialLoadRef = useRef(true);
  const [unreadPublic, setUnreadPublic] = useState(0);
  const [unreadPrivate, setUnreadPrivate] = useState<Record<string, number>>({});

  useEffect(() => {
    const q = query(collection(db, "users"));
    return onSnapshot(q, (snap) => {
      setUsers(snap.docs.map((d) => ({ uid: d.id, ...d.data() })));
    });
  }, []);

  useEffect(() => {
    initialLoadRef.current = true;
    const q = query(collection(db, "messages"), orderBy("createdAt", "desc"), limit(PAGE_SIZE));
    return onSnapshot(q, (snap) => {
      const docs = snap.docs.reverse();
      const msgs = docs.map((d) => ({ id: d.id, ...d.data() }));
      setMessages(msgs);
      if (docs.length > 0) {
        latestRef.current = docs[docs.length - 1];
        lastDocRef.current = docs[0];
        setHasMore(docs.length >= PAGE_SIZE);
      }
      initialLoadRef.current = false;
    });
  }, []);

  const loadOlderMessages = useCallback(async () => {
    if (!lastDocRef.current || loadingOlder || !hasMore) return;
    setLoadingOlder(true);
    const q = query(
      collection(db, "messages"),
      orderBy("createdAt", "desc"),
      startAfter(lastDocRef.current),
      limit(PAGE_SIZE)
    );
    const snap = await getDocs(q);
    const docs = snap.docs.reverse();
    if (docs.length > 0) {
      lastDocRef.current = snap.docs[snap.docs.length - 1];
      setHasMore(docs.length >= PAGE_SIZE);
      setMessages((prev) => [...docs.map((d) => ({ id: d.id, ...d.data() })), ...prev]);
    } else {
      setHasMore(false);
    }
    setLoadingOlder(false);
  }, [loadingOlder, hasMore]);

  useEffect(() => {
    if (!selectedUser) return;
    initialLoadRef.current = true;
    const chatId = [user.uid, selectedUser.uid].sort().join("_");
    const q = query(
      collection(db, "privateChats", chatId, "messages"),
      orderBy("createdAt", "desc"),
      limit(PAGE_SIZE)
    );
    return onSnapshot(q, (snap) => {
      const docs = snap.docs.reverse();
      const msgs = docs.map((d) => ({ id: d.id, ...d.data() }));
      setPrivateMessages(msgs);
      if (docs.length > 0) {
        latestPrivateRef.current = docs[docs.length - 1];
        lastPrivateDocRef.current = docs[0];
        setPrivateHasMore(docs.length >= PAGE_SIZE);
      }
      initialLoadRef.current = false;
    });
  }, [selectedUser, user]);

  const loadOlderPrivate = useCallback(async () => {
    if (!lastPrivateDocRef.current || privateLoadingOlder || !privateHasMore) return;
    setPrivateLoadingOlder(true);
    const chatId = [user.uid, selectedUser!.uid].sort().join("_");
    const q = query(
      collection(db, "privateChats", chatId, "messages"),
      orderBy("createdAt", "desc"),
      startAfter(lastPrivateDocRef.current),
      limit(PAGE_SIZE)
    );
    const snap = await getDocs(q);
    const docs = snap.docs.reverse();
    if (docs.length > 0) {
      lastPrivateDocRef.current = snap.docs[snap.docs.length - 1];
      setPrivateHasMore(docs.length >= PAGE_SIZE);
      setPrivateMessages((prev) => [...docs.map((d) => ({ id: d.id, ...d.data() })), ...prev]);
    } else {
      setPrivateHasMore(false);
    }
    setPrivateLoadingOlder(false);
  }, [privateLoadingOlder, privateHasMore, selectedUser, user]);

  useEffect(() => {
    if (selectedUser) { setUnreadPrivate((prev) => ({ ...prev, [selectedUser.uid]: 0 })); return; }
    const q = query(collection(db, "messages"), orderBy("createdAt", "desc"), limit(1));
    return onSnapshot(q, (snap) => {
      if (snap.docs.length === 0) return;
      const msg = snap.docs[0].data();
      if (msg.userId !== user.uid && !selectedUser) {
        setUnreadPublic((prev) => prev + 1);
      }
    });
  }, [selectedUser, user]);

  useEffect(() => {
    if (!selectedUser) return;
    const q = query(
      collection(db, "privateChats", [user.uid, selectedUser.uid].sort().join("_"), "messages"),
      orderBy("createdAt", "desc"),
      limit(1)
    );
    const unsub = onSnapshot(q, (snap) => {
      if (snap.docs.length === 0) return;
      setUnreadPrivate((prev) => ({ ...prev, [selectedUser.uid]: 0 }));
    });
    return unsub;
  }, [selectedUser, user]);

  useEffect(() => {
    if (selectedUser) return;
    const q = query(
      collection(db, "privateChats"),
      where("users", "array-contains", user.uid)
    );
    return onSnapshot(q, () => {
      const chatIds = [""];
      chatIds.forEach(() => {});
    });
  }, [selectedUser, user]);

  useEffect(() => {
    const q = query(collection(db, "messages"), orderBy("createdAt", "desc"), limit(1));
    return onSnapshot(q, (snap) => {
      if (snap.docs.length === 0 || selectedUser) return;
      const msg = snap.docs[0].data();
      if (msg.userId !== user.uid) {
        setUnreadPublic((prev) => prev + 1);
      }
    });
  }, [selectedUser, user]);

  useEffect(() => {
    const chatsQuery = query(
      collection(db, "privateChats"),
      where("users", "array-contains", user.uid)
    );
    return onSnapshot(chatsQuery, (snap) => {
      const counts: Record<string, number> = {};
      snap.docs.forEach((d) => {
        const chatId = d.id;
        onSnapshot(
          query(collection(db, "privateChats", chatId, "messages"), orderBy("createdAt", "desc"), limit(1)),
          (msgSnap) => {
            if (msgSnap.docs.length === 0) return;
            const msg = msgSnap.docs[0].data();
            if (msg.from !== user.uid) {
              const otherUid = msg.from === user.uid ? msg.to : msg.from;
              counts[otherUid] = (counts[otherUid] || 0) + 1;
            }
          }
        );
      });
      setTimeout(() => setUnreadPrivate(counts), 500);
    });
  }, [user]);

  return (
    <div className="flex flex-1 overflow-hidden w-full">
      <div className={`${sidebarOpen ? "block" : "hidden"} lg:block lg:w-60 w-full lg:relative fixed inset-0 z-40 lg:z-auto`}>
        <div className="lg:hidden fixed inset-0 bg-black/50 z-30" onClick={() => setSidebarOpen(false)} />
        <div className="relative z-40 lg:z-auto">
          <Sidebar
            users={users}
            user={user}
            setSelectedUser={(u: any) => { setSelectedUser(u); setSidebarOpen(false); }}
            selectedUser={selectedUser}
            unreadPublic={unreadPublic}
            unreadPrivate={unreadPrivate}
          />
        </div>
      </div>
      <div className="flex-1 flex flex-col bg-gray-900 overflow-hidden min-w-0">
        {selectedUser ? (
          <PrivateChat
            user={user}
            selectedUser={selectedUser}
            privateMessages={privateMessages}
            hasMore={privateHasMore}
            loadingOlder={privateLoadingOlder}
            onLoadOlder={loadOlderPrivate}
            onToggleSidebar={() => setSidebarOpen((o) => !o)}
          />
        ) : (
          <PublicChat
            user={user}
            messages={messages}
            hasMore={hasMore}
            loadingOlder={loadingOlder}
            onLoadOlder={loadOlderMessages}
            onToggleSidebar={() => setSidebarOpen((o) => !o)}
          />
        )}
      </div>
    </div>
  );
}

import { useRef, useLayoutEffect, useCallback, useState } from "react";

export function useScrollManager() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const restoreRef = useRef<{ scrollHeight: number; scrollTop: number } | null>(null);
  const prevLoadingRef = useRef(false);
  const forceScrollRef = useRef(false);
  const lastIdRef = useRef<string | null>(null);
  const [newMsgCount, setNewMsgCount] = useState(0);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const wasNear = isNearBottomRef.current;
    isNearBottomRef.current = distFromBottom < 100;
    if (isNearBottomRef.current && !wasNear) {
      setNewMsgCount(0);
    }
  }, []);

  const scrollToBottom = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    isNearBottomRef.current = true;
    setNewMsgCount(0);
  }, []);

  const saveScrollPosition = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    restoreRef.current = {
      scrollHeight: el.scrollHeight,
      scrollTop: el.scrollTop,
    };
  }, []);

  const restoreScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el || !restoreRef.current) return;
    const prev = restoreRef.current;
    el.scrollTop = prev.scrollTop + (el.scrollHeight - prev.scrollHeight);
    restoreRef.current = null;
  }, []);

  const onMessageEffect = useCallback(
    (lastMsg: any, isOwn: boolean) => {
      if (!lastMsg || lastMsg.id === lastIdRef.current) return;
      if (forceScrollRef.current) {
        forceScrollRef.current = false;
        scrollToBottom();
        lastIdRef.current = lastMsg.id;
        return true;
      }
      if (isNearBottomRef.current) {
        scrollToBottom();
        lastIdRef.current = lastMsg.id;
        return true;
      }
      if (!isOwn) {
        setNewMsgCount((c) => c + 1);
      }
      lastIdRef.current = lastMsg.id;
      return false;
    },
    [scrollToBottom]
  );

  const ScrollRestore = ({ loadingOlder }: { loadingOlder: boolean }) => {
    useLayoutEffect(() => {
      if (loadingOlder) {
        prevLoadingRef.current = true;
        return;
      }
      if (prevLoadingRef.current && !loadingOlder) {
        restoreScroll();
        prevLoadingRef.current = false;
      }
    }, [loadingOlder]);
    return null;
  };

  return {
    scrollRef,
    bottomRef,
    newMsgCount,
    setNewMsgCount,
    handleScroll,
    scrollToBottom,
    saveScrollPosition,
    forceScrollRef,
    lastIdRef,
    onMessageEffect,
    ScrollRestore,
  };
}

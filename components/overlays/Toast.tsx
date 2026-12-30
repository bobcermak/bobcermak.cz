"use client";

import { useEffect, useState, type FC } from "react";
import { onToast, type ToastMessage } from "@/lib/toast";

const STAY_MS = 2600;
const Toast: FC = () => {
  const [message, setMessage] = useState<ToastMessage | null>(null);

  useEffect(() => onToast(setMessage), []);
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), STAY_MS);
    return () => window.clearTimeout(timer);
  }, [message]);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6.5 z-100 flex justify-center max-mid:bottom-5">
      {message && (
        <p key={message.id} className="rounded-option bg-ink px-5.5 py-3.75 font-text font-bold tracking-normal text-paper ring-3 ring-lime motion-safe:animate-toast">
          {message.text}
        </p>
      )}
    </div>
  );
};
export default Toast;
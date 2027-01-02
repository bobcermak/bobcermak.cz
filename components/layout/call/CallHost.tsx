"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type FC } from "react";
import { CALL_EVENT } from "@/lib/callRequest";

const CallWindow = dynamic(() => import("./CallWindow"), { ssr: false });
const ConfirmSent = dynamic(() => import("@/components/overlays/ConfirmSent"), { ssr: false });

// One call window for the whole web, any button opens it with openCall
const CallHost: FC = () => {
  const [open, setOpen] = useState(false);
  const [confirmed, setConfirmed] = useState<string[] | null>(null);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(CALL_EVENT, show);
    return () => window.removeEventListener(CALL_EVENT, show);
  }, []);
  return (
    <>
      {open && (
        <CallWindow
          onClose={() => setOpen(false)}
          onSent={(lines) => {
            setOpen(false);
            setConfirmed(lines);
          }}
        />
      )}
      {confirmed && <ConfirmSent title="Těším se." lines={confirmed} onClose={() => setConfirmed(null)}/>}
    </>
  );
};
export default CallHost;
"use client";

import { useEffect, useState, type FC } from "react";
import { introStarted } from "@/lib/motion/intro";
import Cursor from "./Cursor";
import PageTransition from "./PageTransition";
import ScrollLine from "./ScrollLine";

const PageFrame: FC = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    introStarted().then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);
  if (!ready) return null;
  return (
    <>
      <ScrollLine/>
      <PageTransition/>
      <Cursor/>
    </>
  );
};
export default PageFrame;
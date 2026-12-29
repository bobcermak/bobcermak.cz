import type { FC, ReactNode } from "react";

// Keeps a light text light in Gmail on iPhone, a picture must stay outside
const FixedText: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="bs">
    <div className="bd">{children}</div>
  </div>
);
export default FixedText;
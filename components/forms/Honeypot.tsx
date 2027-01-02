import type { FC } from "react";

const Honeypot: FC = () => (
  <input type="text" name="company" defaultValue="" readOnly tabIndex={-1} autoComplete="off" aria-hidden="true" data-lpignore="true" data-1p-ignore data-form-type="other" className="pointer-events-none absolute size-px opacity-0"/>
);
export default Honeypot;
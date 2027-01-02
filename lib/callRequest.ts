export const CALL_EVENT = "bc-call";
export const openCall = () => window.dispatchEvent(new Event(CALL_EVENT));
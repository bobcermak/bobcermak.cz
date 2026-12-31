const STORAGE_KEY = "bc-lupa-v1";
const ADDRESS = /^([a-z0-9\u00a1-\uffff-]+\.)+[a-z\u00a1-\uffff]{2,}$/;
export const WEB_CHECK_HREF = "/lupa";
export const ADDRESS_ERROR = "Zadejte adresu ve tvaru vasefirma.cz.";
export const cleanAddress = (typed: string) => {
  const host = typed.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/[/?#].*$/, "");
  return ADDRESS.test(host) ? host : null;
};
export const keepAddress = (address: string) => {
  try {
    sessionStorage.setItem(STORAGE_KEY, address);
  } catch {}
};
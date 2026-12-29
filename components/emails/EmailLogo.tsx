import { Img } from "@react-email/components";
import { BRAND_FULL_NAME } from "@/types/brand";
import { assetUrl } from "./mail/theme";

const EmailLogo = () => (
  <Img src={assetUrl("logo.png")} width="179" height="36" alt={BRAND_FULL_NAME} style={{ display: "block" }} />
);
export default EmailLogo;
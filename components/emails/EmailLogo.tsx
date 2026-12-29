import { Img } from "@react-email/components";
import { BRAND_NAME, BRAND_SUFFIX } from "@/types/brand";
import { assetUrl } from "./mail/theme";

const EmailLogo = () => (
  <Img src={assetUrl("logo.png")} width="179" height="36" alt={`${BRAND_NAME} ${BRAND_SUFFIX}`} style={{ display: "block" }} />
);
export default EmailLogo;
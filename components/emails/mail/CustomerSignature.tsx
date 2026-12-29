import type { FC } from "react";
import { Img } from "@react-email/components";
import Band from "./Band";
import { assetUrl, bg, BODY_FONT, INK, LIME, SHARP, SITE_URL, WHITE } from "./theme";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/types/contact";

const contact = { color: WHITE, textDecoration: "none" };
const CustomerSignature: FC = () => (
  <>
    <tr>
      <td {...bg(LIME)} style={{ backgroundColor: LIME, padding: 0 }}>
        <a href={SITE_URL} style={{ color: INK, textDecoration: "none" }}>
          <Img src={assetUrl("podpis.gif")} width="600" height="182" alt="Bob Čermák Studio: weby, systémy, AI, aplikace a grafika" style={{ display: "block", width: "100%", height: "auto", border: 0, color: INK, font: `700 18px/1.4 ${BODY_FONT}` }} />
        </a>
      </td>
    </tr>
    <Band tone="ink" padding="20px 36px 26px">
      <table role="presentation" width="100%" cellPadding="0" cellSpacing="0" border={0}>
        <tbody>
          <tr>
            <td className="fc fs" style={{ fontFamily: BODY_FONT, fontSize: "16px", fontWeight: 700, lineHeight: 1.7, color: WHITE, paddingRight: "12px" }}>
              <a href={CONTACT_PHONE_HREF} style={contact}>{CONTACT_PHONE}</a>
              <br />
              <a href={`mailto:${CONTACT_EMAIL}`} style={contact}>{CONTACT_EMAIL}</a>
            </td>
            <td className="fs fw" align="right">
              <table role="presentation" cellPadding="0" cellSpacing="0" border={0}>
                <tbody>
                  <tr>
                    <td {...bg(LIME)} style={{ backgroundColor: LIME, borderRadius: SHARP(14) }}>
                      <a href={SITE_URL} style={{ display: "block", padding: "12px 16px", fontFamily: BODY_FONT, fontSize: "15px", fontWeight: 700, lineHeight: 1.2, color: INK, textDecoration: "none" }}>
                        bobcermak.cz
                      </a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>
    </Band>
  </>
);
export default CustomerSignature;
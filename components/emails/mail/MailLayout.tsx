import type { FC, ReactNode } from "react";
import { Body, Html, Img, Preview } from "@react-email/components";
import { assetUrl, bg, BODY_FONT, headHtml, INK, LIME, PAGE, WHITE } from "./theme";

type MailLayoutProps = {
  subject: string;
  preview: string;
  image: string;
  headline: string;
  dark?: boolean;
  mobileAmount?: number;
  children: ReactNode;
};
// One 600 px column of colour bands, starting with the picture of the headline
const MailLayout: FC<MailLayoutProps> = ({ subject, preview, image, headline, dark, mobileAmount = 44, children }) => (
  <Html lang="cs">
    <head dangerouslySetInnerHTML={{ __html: headHtml(subject, mobileAmount) }} />
    <Body className="bg" style={{ margin: 0, padding: 0, backgroundColor: PAGE }}>
      <Preview>{preview}</Preview>
      <table role="presentation" width="100%" cellPadding="0" cellSpacing="0" border={0}>
        <tbody>
          <tr>
            <td className="out bg" align="center" {...bg(PAGE)} style={{ backgroundColor: PAGE, padding: "24px 12px" }}>
              <table role="presentation" className="c" width="600" cellPadding="0" cellSpacing="0" border={0} style={{ width: "600px", maxWidth: "600px", tableLayout: "fixed", textAlign: "left" }}>
                <tbody>
                  <tr>
                    <td {...bg(dark ? INK : LIME)} style={{ backgroundColor: dark ? INK : LIME, padding: 0 }}>
                      <Img
                        src={assetUrl(image)}
                        width="600"
                        height="240"
                        alt={headline}
                        style={{ display: "block", width: "100%", maxWidth: "600px", height: "auto", border: 0, color: dark ? WHITE : INK, font: `700 34px/1.15 ${BODY_FONT}` }}
                      />
                    </td>
                  </tr>
                  {children}
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>
    </Body>
  </Html>
);
export default MailLayout;
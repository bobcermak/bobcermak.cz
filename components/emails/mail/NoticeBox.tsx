import type { FC, ReactNode } from "react";
import MailText from "./MailText";
import { bg, INK, LIME, SHARP, SOFT } from "./theme";

type NoticeBoxProps = {
  label: string;
  lime?: boolean;
  children: ReactNode;
};
const NoticeBox: FC<NoticeBoxProps> = ({ label, lime, children }) => (
  <table role="presentation" width="100%" cellPadding="0" cellSpacing="0" border={0}>
    <tbody>
      <tr>
        <td className={lime ? "l" : "s"} {...bg(lime ? LIME : SOFT)} style={{ backgroundColor: lime ? LIME : SOFT, borderRadius: SHARP(22), padding: "20px 22px" }}>
          <MailText size={14} bold muted={!lime} color={lime ? INK : undefined} margin="0 0 6px">
            {label}
          </MailText>
          <MailText adaptive={!lime} margin="0">
            {children}
          </MailText>
        </td>
      </tr>
    </tbody>
  </table>
);
export default NoticeBox;
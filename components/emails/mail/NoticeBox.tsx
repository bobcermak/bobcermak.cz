import type { FC, ReactNode } from "react";
import MailText from "./MailText";
import { bg, fill, PANEL, SHARP } from "./theme";

type NoticeBoxProps = {
  label: string;
  large?: boolean;
  children: ReactNode;
};
const NoticeBox: FC<NoticeBoxProps> = ({ label, large, children }) => (
  <table role="presentation" width="100%" cellPadding="0" cellSpacing="0" border={0}>
    <tbody>
      <tr>
        <td {...bg(PANEL)} style={{ ...fill(PANEL), borderRadius: SHARP(22), padding: "20px 22px" }}>
          <MailText size={14} bold muted margin="0 0 6px">
            {label}
          </MailText>
          <MailText size={large ? 20 : 17} bold={large && 600} margin="0">
            {children}
          </MailText>
        </td>
      </tr>
    </tbody>
  </table>
);
export default NoticeBox;
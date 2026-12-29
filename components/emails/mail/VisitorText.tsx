import { Fragment, type FC } from "react";

type VisitorTextProps = {
  text: string;
};
// Text from the visitor stays plain text and keeps its lines, Outlook ignores pre-wrap
const VisitorText: FC<VisitorTextProps> = ({ text }) => (
  <>
    {text.split(/\r?\n/).map((line, index) => (
      <Fragment key={index}>
        {index > 0 && <br />}
        {line}
      </Fragment>
    ))}
  </>
);
export default VisitorText;
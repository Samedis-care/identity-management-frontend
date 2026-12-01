import React from "react";
import { InfoBox } from "components-care";
import { useTranslation } from "react-i18next";

export interface ErrorInfoProps {
  message: string;
}

/**
 * error message in an open red InfoBox, announced by screen readers when it
 * appears (role alert): the focus stays where the user was, e.g. on a submit
 * button. A notice, not a section: its heading stays out of the outline of
 * the page or dialog it shows in.
 */
const ErrorInfo = (props: ErrorInfoProps) => {
  const { t } = useTranslation("account");
  return (
    <InfoBox
      role={"alert"}
      status={"error"}
      heading={t("common.error")}
      headingComponent={"div"}
      message={props.message}
      alwaysExpanded
    />
  );
};

export default React.memo(ErrorInfo);

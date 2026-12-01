import React from "react";
import { useTranslation } from "react-i18next";
import ErrorPage from "./components/ErrorPage";

const Forbidden = () => {
  const { t } = useTranslation("common");
  return (
    <ErrorPage
      title={t("errors.forbidden.title")}
      message={t("errors.forbidden.message")}
    />
  );
};

export default React.memo(Forbidden);

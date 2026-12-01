import React from "react";
import { useTranslation } from "react-i18next";
import ErrorPage from "./components/ErrorPage";

const NotFound = () => {
  const { t } = useTranslation("common");
  return (
    <ErrorPage
      title={t("errors.not-found.title")}
      message={t("errors.not-found.message")}
    />
  );
};

export default React.memo(NotFound);

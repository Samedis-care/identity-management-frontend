import React from "react";
import {
  Breadcrumbs,
  Link as MuiLink,
  Typography,
  styled,
} from "@mui/material";
import { Link } from "components-care";
import { useTranslation } from "react-i18next";

export interface DrillDownCrumb {
  label: React.ReactNode;
  /** link target; the last crumb (the open record) has none */
  to?: string;
}

export interface DrillDownBarProps {
  /** from the page down to the open record */
  crumbs: DrillDownCrumb[];
}

const Root = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  minHeight: 48,
  flexShrink: 0,
  padding: theme.spacing(0, 2),
  borderBottom: `1px solid ${theme.palette.divider}`,
  "& .MuiBreadcrumbs-li": { ...theme.typography.subtitle1 },
}));

/**
 * Path of a record opened from a tab of a page, in place of that page's tab
 * bar: the record brings its own tabs, so only one tab level is visible
 */
const DrillDownBar = (props: DrillDownBarProps) => {
  const { t } = useTranslation("common");
  return (
    <Root>
      <Breadcrumbs aria-label={t("drill-down-bar.label")}>
        {props.crumbs.map((crumb, idx) =>
          crumb.to ? (
            <MuiLink key={idx} to={crumb.to} component={Link} underline="hover">
              {crumb.label}
            </MuiLink>
          ) : (
            // the open record: text in the path, not a heading
            <Typography
              key={idx}
              component={"span"}
              color={"text.primary"}
              variant={"subtitle1"}
              aria-current={"page"}
            >
              {crumb.label}
            </Typography>
          ),
        )}
      </Breadcrumbs>
    </Root>
  );
};

export default React.memo(DrillDownBar);

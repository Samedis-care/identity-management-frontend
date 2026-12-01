import React from "react";
import { styled, Typography } from "@mui/material";
import { PageTitle } from "components-care";

export interface ErrorPageProps {
  /** the page's name, its heading */
  title: string;
  /** what happened, below the heading */
  message: string;
}

// centred in the content area; white on the page gradient like the page
// titles, in the text color inside a white box (an admin page's tab, a CRUD's
// record view)
const Root = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "100%",
  width: "100%",
  padding: theme.spacing(2),
  textAlign: "center",
  color: theme.palette.common.white,
  ".MuiPaper-root &": { color: theme.palette.text.primary },
}));

const Title = styled(PageTitle)(({ theme }) => ({
  marginBottom: theme.spacing(1),
}));

/**
 * An error page (not found, forbidden): its title is the page's heading, which
 * names the document and takes the focus after a navigation
 */
const ErrorPage = (props: ErrorPageProps) => (
  <Root>
    <Title>{props.title}</Title>
    <Typography>{props.message}</Typography>
  </Root>
);

export default React.memo(ErrorPage);

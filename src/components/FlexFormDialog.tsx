import React from "react";
import { dialogContentClasses, styled } from "@mui/material";
import { FormDialogProps, FullFormDialog } from "components-care";

const StyledDialog = styled(FullFormDialog)({
  [`& .${dialogContentClasses.root}`]: {
    display: "flex",
    flexDirection: "column",
  },
});

/**
 * components-care's FullFormDialog for content that scrolls in a pane of its
 * own (a document, a data grid): the dialog content is a flex column, so that
 * content can shrink to the height the dialog has on the screen. Its root sets
 * `minHeight: 0` and lets the pane shrink, which then scrolls, rather than the
 * dialog content around it. No height in the content has to count the dialog's
 * title row or paddings.
 */
const FlexFormDialog = (props: FormDialogProps) => <StyledDialog {...props} />;

export default React.memo(FlexFormDialog);

import React, { useCallback, useState } from "react";
import {
  BackendDataGrid,
  DataGridNoPersist,
  ModelUnknown,
} from "components-care";
import { BackendDataGridProps } from "components-care/dist/backend-components/DataGrid";
import { Box, Button, styled, Tooltip } from "@mui/material";
import { KeyboardArrowRight as OpenIcon } from "@mui/icons-material";
import { IDataGridContentSelectRowViewProps } from "components-care/dist/standalone/DataGrid/Content/SelectRowView";
import { useTranslation } from "react-i18next";
import FlexFormDialog from "./FlexFormDialog";

const StyledOpenIcon = styled(OpenIcon)(({ theme }) => ({
  cursor: "pointer",
  "&:hover": {
    color: theme.palette.primary.main,
  },
}));

// 80vh where the screen has room for it; else as high as the dialog can be,
// the grid takes what the Add button leaves
const Root = styled("div")({
  height: "80vh",
  minHeight: 0,
  display: "flex",
  flexDirection: "column",
});

const GridContainer = styled("div")({
  flex: "1 1 0",
  minHeight: 0,
});

export type DataGridPickerProps<M extends ModelUnknown> = Omit<
  BackendDataGridProps<M>,
  | "disableSelection"
  | "disableFooter"
  | "customSelectionControl"
  | "onSelectionChange"
  | "prohibitMultiSelect"
> &
  (
    | {
        onSelect: (id: string) => void;
        multiple?: false;
      }
    | {
        onSelect: (ids: string[]) => void;
        multiple: true;
      }
  ) & {
    onClose: () => void;
    /** names the dialog, which shows no title: what is picked, translated */
    "aria-label": string;
  };

const DataGridPicker = <M extends ModelUnknown>(
  props: DataGridPickerProps<M>,
) => {
  const {
    onSelect,
    onClose,
    multiple,
    "aria-label": ariaLabel,
    ...gridProps
  } = props;
  const { t } = useTranslation("common");

  const [selected, setSelected] = useState<string[]>([]);
  const handleSelectionChange = useCallback((_: boolean, ids: string[]) => {
    setSelected(ids);
  }, []);
  const handleDone = useCallback(() => {
    (onSelect as (ids: string[]) => void)(selected);
    onClose();
  }, [onSelect, selected, onClose]);

  return (
    <FlexFormDialog onClose={onClose} aria-label={ariaLabel}>
      <Root>
        <DataGridNoPersist>
          {multiple ? (
            <>
              <GridContainer>
                <BackendDataGrid
                  {...gridProps}
                  disableFooter
                  disableExport
                  onSelectionChange={handleSelectionChange}
                />
              </GridContainer>
              <Box sx={{ p: 2 }}>
                <Button onClick={handleDone} variant={"contained"}>
                  {t("picker.add")}
                </Button>
              </Box>
            </>
          ) : (
            <GridContainer>
              <BackendDataGrid
                {...gridProps}
                disableSelection
                disableFooter
                disableExport
                customSelectionControl={(
                  props: IDataGridContentSelectRowViewProps,
                ) => {
                  return (
                    <Tooltip title={t("data-grid.pick") ?? ""}>
                      <StyledOpenIcon
                        aria-label={t("data-grid.pick")}
                        onClick={() => {
                          onSelect(props.id);
                          onClose();
                        }}
                      />
                    </Tooltip>
                  );
                }}
              />
            </GridContainer>
          )}
        </DataGridNoPersist>
      </Root>
    </FlexFormDialog>
  );
};

export default React.memo(DataGridPicker) as typeof DataGridPicker;

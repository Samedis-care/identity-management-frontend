import React from "react";
import { PageProps } from "components-care/dist/backend-components/Form/Form";
import { AppBar, Grid, Tab } from "@mui/material";
import {
  DefaultFormPage,
  FormField,
  FormTab,
  ModelFieldNames,
  RoutedTabs,
  RoutedTabPanelWrapper,
  useRoutedTabPanel,
} from "components-care";
import { CrudFormProps } from "components-care/dist/backend-components/CRUD";
import { useTranslation } from "react-i18next";
import ImCrud from "../../../../components-care/ImCrud";
import {
  useFunctionalityModel,
  FunctionalityModelToSelectorData,
} from "../../../../components-care/models/FunctionalityModel";
import {
  useRoleModel,
  RoleModelToRowLabel,
} from "../../../../components-care/models/RoleModel";
import UserOrganizationSelector from "./components/UserOrganizationSelector";
import { OpenFunctionality, OpenRole } from "../UserForm";
import FormPagePaper from "../../../../components/FormPagePaper";
import type { UserModelType } from "../../../../components-care/models/UserModel";

/** The model fields of the main tab, for its tab's marks (keep in step with the fields there) */
const MAIN_FIELDS: readonly ModelFieldNames<UserModelType>[] = [
  "active",
  "email",
  "recovery_email",
  "unconfirmed_recovery_email",
  "first_name",
  "last_name",
  "gender",
  "locale",
];

const UserForm = (props: PageProps<UserModelType, CrudFormProps>) => {
  const { t } = useTranslation("users");
  const tab = useRoutedTabPanel();

  const rolesModel = useRoleModel({ user: props.id });
  const functionalityModel = useFunctionalityModel({ user: props.id });

  return (
    <DefaultFormPage {...props}>
      <AppBar position={"static"}>
        <RoutedTabs aria-label={t("form.tabs.label")}>
          <FormTab
            value={""}
            label={t("form.tabs.main")}
            fields={MAIN_FIELDS}
          />
          <Tab value={"actors"} label={t("form.tabs.actors")} />
          <Tab value={"roles"} label={t("form.tabs.roles")} />
          <Tab value={"permissions"} label={t("form.tabs.permissions")} />
        </RoutedTabs>
      </AppBar>
      <FormPagePaper>
        <RoutedTabPanelWrapper>
          {tab("actors", <UserOrganizationSelector userId={props.id} />)}
          {tab(
            "roles",
            <ImCrud
              storageKey={"tenant-user-roles"}
              model={rolesModel}
              getRowLabel={RoleModelToRowLabel}
              key={"role"}
              readPermission={false}
              editPermission={false}
              newPermission={false}
              exportPermission={false}
              deletePermission={false}
              disableRouting
              disableGridWrapper
              gridProps={{
                prohibitMultiSelect: true,
                customSelectionControl: OpenRole,
              }}
            >
              {undefined}
            </ImCrud>,
          )}
          {tab(
            "permissions",
            <ImCrud
              storageKey={"tenant-user-functionality"}
              model={functionalityModel}
              getRowLabel={FunctionalityModelToSelectorData}
              key={"func"}
              readPermission={false}
              editPermission={false}
              newPermission={false}
              exportPermission={false}
              deletePermission={false}
              disableRouting
              disableGridWrapper
              gridProps={{
                prohibitMultiSelect: true,
                customSelectionControl: OpenFunctionality,
              }}
            >
              {undefined}
            </ImCrud>,
          )}
          {tab(
            "",
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 2 }}>
                <FormField name={"active"} />
              </Grid>
              <Grid size={{ xs: 12, sm: 10 }}>
                <FormField name={"email"} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormField name={"recovery_email"} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormField name={"unconfirmed_recovery_email"} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormField name={"first_name"} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormField name={"last_name"} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormField name={"gender"} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormField name={"locale"} />
              </Grid>
            </Grid>,
          )}
        </RoutedTabPanelWrapper>
      </FormPagePaper>
    </DefaultFormPage>
  );
};

export default React.memo(UserForm);

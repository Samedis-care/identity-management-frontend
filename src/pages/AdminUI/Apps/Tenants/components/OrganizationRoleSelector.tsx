import React from "react";
import {
  FormCrudMultiSelect,
  ModelRecord,
  MultiSelectorData,
  useNavigate,
} from "components-care";
import useApp from "../../../../../utils/useApp";
import { useTranslation } from "react-i18next";
import {
  RoleModelSelectorSort,
  useRoleModel,
} from "../../../../../components-care/models/RoleModel";
import useTenant from "../../../../../utils/useTenant";
import { getOrganizationRoleId } from "../../components/organizationRoleData";
import type { RoleModelType } from "../../../../../components-care/models/RoleModel";

export interface OrganizationRoleSelectorProps {
  organizationId: string | null;
}

export interface OrganizationRoleData extends MultiSelectorData {
  /**
   * The ID of the functionality
   */
  role_id: string;
}

const OrganizationRoleSelector = (props: OrganizationRoleSelectorProps) => {
  const model = useRoleModel({ tenant: null });
  const app = useApp();
  const tenant = useTenant();
  const { t } = useTranslation("ous");
  const navigate = useNavigate();

  return (
    <FormCrudMultiSelect<RoleModelType, OrganizationRoleData>
      field={"functionalities"}
      getEndpoint={(id: string) =>
        `v1/apps/${app}/tenants/${tenant}/organizations/${id}/actor_roles`
      }
      model={model}
      initialId={props.organizationId}
      label={t("relationships.roles.label")}
      enableIcons
      placeholder={t("relationships.roles.placeholder")}
      serialize={(record: OrganizationRoleData) => ({
        id: record.value,
        role_id: record.role_id,
        label: record.label,
        icon: record.icon,
      })}
      deserialize={(data: Record<string, unknown>): OrganizationRoleData => {
        const roleId = getOrganizationRoleId(data);
        return {
          value: data.id as string,
          role_id: roleId,
          label: (data.label as string) ?? (data.title as string),
          onClick: () => navigate(`/apps/${app}/roles/${roleId}`),
        };
      }}
      deserializeModel={(
        data: ModelRecord<RoleModelType>,
      ): Omit<OrganizationRoleData, "value"> => ({
        role_id: data.id,
        label: data.title,
        onClick: () => navigate(`/apps/${app}/roles/${data.id}`),
      })}
      getIdOfData={(data) => data.role_id}
      sort={RoleModelSelectorSort}
    />
  );
};

export default React.memo(OrganizationRoleSelector);

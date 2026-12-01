import React, {
  Dispatch,
  SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  Box,
  Container,
  createTheme,
  Grid,
  Link,
  Paper,
  styled,
  ThemeOptions,
  ThemeProvider,
  Typography,
  useTheme,
} from "@mui/material";
import {
  CenteredTypography,
  deepAssign,
  Loader,
  ModelDataTypeColorRendererCC,
  showErrorDialog,
  useDialogContext,
  useLocation,
  useNavigate,
  useParams,
} from "components-care";
import type {
  PaletteColor,
  PaletteColorOptions,
  SimplePaletteColorOptions,
} from "@mui/material/styles";
import { Account } from "../../../utils/AccountManager";
import { getTheme } from "../../../theme";
import { useQuery } from "@tanstack/react-query";
import BackendHttpClient from "../../../components-care/connectors/BackendHttpClient";
import {
  AppInfo,
  AppInfoResponse,
  AppThemeColor,
} from "../../../api/ident-services/AppInfo";
import AuthMode from "components-care/dist/backend-integration/Connector/AuthMode";
import { ContentDataResponse } from "../../../api/ident-services/Content";
import { Trans, useTranslation } from "react-i18next";
import { marked } from "marked";
import SocialLogins, { enableSocialLogins } from "./SocialLogins";
import PolicyViewer from "../../../components/PolicyViewer";
import LangSelector from "./LangSelector";
import {
  ProviderImprintUrl,
  ProviderLegalName,
  ProviderLogoUrl,
} from "../../../constants";

// the action button color an app can set for its login pages
// (config.theme.components_care.ui_kit.action_button.background_color)
declare module "@mui/material/styles" {
  interface Palette {
    actionButton?: PaletteColor;
  }
  interface PaletteOptions {
    actionButton?: PaletteColorOptions;
  }
}
declare module "@mui/material/Button" {
  interface ButtonPropsColorOverrides {
    actionButton: true;
  }
}

// the check the app form runs on these colors
const colorType = new ModelDataTypeColorRendererCC();

/**
 * Whether a color of an app's theme is one MUI's palette reads
 * @param color The stored color
 * @returns false for none ("", null) and for text that is no color (`zzz`,
 * `red`, `#zzz`): MUI's palette can't read those
 */
const isColor = (color: string | null | undefined): color is string =>
  !!color && colorType.validate(color) === null;

/**
 * An app's palette color for its login pages
 * @param color The stored color
 * @returns main and the shades that are colors (MUI computes the others from
 * main); undefined if main is no color, then IM's color stays
 */
const getPaletteColor = (
  color: AppThemeColor | undefined,
): SimplePaletteColorOptions | undefined => {
  if (!isColor(color?.main)) return undefined;
  return {
    main: color.main,
    ...(isColor(color.light) && { light: color.light }),
    ...(isColor(color.dark) && { dark: color.dark }),
  };
};

export interface AuthPageLayoutProps {
  children: NonNullable<React.ReactNode>;
}

export interface AuthPageRouteParams {
  app?: string;
}

const Root = styled("div")(({ theme }) => ({
  position: "absolute",
  backgroundColor: theme.palette.background.advanced
    ? undefined
    : theme.palette.background.default,
  background: theme.palette.background.advanced || undefined,
  width: "100%",
  minHeight: "100%",
}));

const GridContainer = styled(Grid)({
  minHeight: "100vh",
});

const StyledContainer = styled(Container)({
  height: "100%",
});

const ContainerGrid = styled(Grid)({
  height: "100%",
});

const AppInfoGrid = styled(Grid)({
  width: "100%",
});

const FooterGrid = styled(Grid)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  width: "100%",
}));

const CompanyLogo = styled("img")({
  maxWidth: "100%",
  width: "auto",
  height: "1.5rem",
  objectFit: "contain",
});

const AppIcon = styled("img")(({ theme }) => ({
  width: "100%",
  height: "100%",
  objectFit: "contain",
  paddingBottom: theme.spacing(2),
}));

const StyledLangSelector = styled(LangSelector)({
  left: "50%",
  transform: "translateX(-50%)",
});

export enum AuthFactorType {
  /**
   * Classic password
   */
  PASSWORD = "password",
  /**
   * Time-based one time password
   */
  TOPT = "topt",
  /**
   * Universal 2nd Factor => WebAuthn
   */
  U2F = "u2f",
  /**
   * managed account, used to show redirect screen
   */
  EXTERNAL_OAUTH = "ext_oauth",
}

export interface AuthPageState {
  /**
   * Show social logins?
   */
  showSocialLogins?: boolean;
  /**
   * Active (selected) account ID of user (may not be known)
   */
  activeAccount?: Account;
  /**
   * Current authentication factor for MFA.
   */
  currentFactor?: AuthFactorType;
  /**
   * Remaining authentication factors for MFA
   */
  remainingFactors: AuthFactorType[];
  /**
   * Redirect URL when auth is complete
   */
  redirectURL?: string;
}

export type AuthPageProps = Record<string, unknown>; // {}

export type AuthPageStateContextType = [
  AuthPageState,
  Dispatch<SetStateAction<AuthPageState>>,
];
const AuthPageStateContext =
  React.createContext<AuthPageStateContextType | null>(null);
export const useAuthPageState = (): AuthPageStateContextType => {
  const ctx = useContext(AuthPageStateContext);
  if (!ctx) throw new Error("Context not set");
  return ctx;
};

const AuthPageAppInfoContext = React.createContext<AppInfo | null>(null);
export const useAuthPageAppInfo = (): AppInfo => {
  const ctx = useContext(AuthPageAppInfoContext);
  if (!ctx) throw new Error("Context not set");
  return ctx;
};

export interface ProviderConfig {
  legalName: string;
  logo?: string | null;
  imprintUrl: string;
}

const CurrentProviderConfig: ProviderConfig = {
  legalName:
    ProviderLegalName ?? "REACT_APP_PROVIDER_LEGAL_NAME not configured!",
  logo: ProviderLogoUrl || null,
  imprintUrl:
    ProviderImprintUrl ??
    "javascript:alert('REACT_APP_PROVIDER_IMPRINT_URL not configured!')",
};

const AuthPageLayoutInner = (props: AuthPageLayoutProps) => {
  const appInfo = useAuthPageAppInfo();
  const { app } = useParams();
  const { t, i18n } = useTranslation("auth");
  const [pushDialog] = useDialogContext();
  const navigate = useNavigate();
  const location = useLocation();

  // handle OAuth failure message
  useEffect(() => {
    const failureMessageId = "failure_message";
    const locationQuery = new URLSearchParams(location.search);
    const failureMessage = locationQuery.get(failureMessageId);
    if (!failureMessage) return;
    locationQuery.delete(failureMessageId);
    navigate({ ...location, search: locationQuery.toString() });
    void showErrorDialog(pushDialog, failureMessage);
  }, [location, navigate, pushDialog]);

  const { data: appText } = useQuery({
    queryKey: ["app-info", appInfo.id],
    queryFn: async () => {
      const contentRecord = appInfo.contents.find(
        (entry) => entry.name === "app-info",
      );
      if (!contentRecord) return "";

      const resp = await BackendHttpClient.get<ContentDataResponse>(
        contentRecord.url,
        null,
        AuthMode.Off,
      );

      const contents = resp.data.attributes.content_translations;

      return (
        // fallback lang
        contents[i18n.language.split("-")[0]] ?? contents["en"]
      );
    },
  });

  const showPrivacyDialog = useCallback(() => {
    pushDialog(<PolicyViewer document={"tos-privacy"} />);
  }, [pushDialog]);

  const statePack = useState<AuthPageState>({
    showSocialLogins: false,
    remainingFactors: [AuthFactorType.PASSWORD],
  });

  return (
    <Root>
      <GridContainer
        container
        sx={{
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          alignContent: "stretch",
          flexWrap: "nowrap",
        }}
      >
        <Grid size="grow" component={"main"}>
          <StyledContainer maxWidth={"xs"}>
            <Box sx={{ my: 4 }}>
              <ContainerGrid
                container
                spacing={4}
                sx={{
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  alignContent: "stretch",
                  flexWrap: "nowrap",
                }}
              >
                <Grid>
                  <StyledLangSelector />
                  <Paper>
                    <Box sx={{ p: 4 }}>
                      {appInfo.image.medium && (
                        <AppIcon
                          src={appInfo.image.medium}
                          alt={appInfo.full_name}
                        />
                      )}
                      <AuthPageStateContext.Provider value={statePack}>
                        {props.children}
                      </AuthPageStateContext.Provider>
                    </Box>
                  </Paper>
                </Grid>
                {enableSocialLogins() && statePack[0].showSocialLogins && (
                  <AppInfoGrid>
                    <Paper>
                      <Box sx={{ p: 4 }}>
                        <SocialLogins app={app ?? "undefined"} />
                      </Box>
                    </Paper>
                  </AppInfoGrid>
                )}
                {appText && (
                  <AppInfoGrid>
                    <Paper>
                      <Box sx={{ p: 4 }}>
                        <Typography variant={"h4"}>
                          {t("app-info.title")}
                        </Typography>
                        <div
                          dangerouslySetInnerHTML={{ __html: marked(appText) }}
                        />
                      </Box>
                    </Paper>
                  </AppInfoGrid>
                )}
              </ContainerGrid>
            </Box>
          </StyledContainer>
        </Grid>
        <FooterGrid>
          <Container maxWidth={"xs"}>
            <Box sx={{ py: 2 }}>
              <Grid container spacing={2}>
                <Grid size={12}>
                  <Typography>
                    <Trans
                      t={t}
                      i18nKey={"footer.text"}
                      values={{
                        HOSTNAME: window.location.hostname,
                        PROVIDER: CurrentProviderConfig.legalName,
                      }}
                      components={{
                        "1": (
                          <Link
                            href={
                              "https://github.com/Samedis-care/identity-management-frontend"
                            }
                          />
                        ),
                        "2": <Link href={CurrentProviderConfig.imprintUrl} />,
                      }}
                    />
                  </Typography>
                </Grid>
                <Grid container spacing={2} size={12}>
                  <Grid size={6}>
                    {CurrentProviderConfig.logo && (
                      <CompanyLogo
                        src={CurrentProviderConfig.logo}
                        alt={t("footer.logo-alt", {
                          PROVIDER: CurrentProviderConfig.legalName,
                        })}
                      />
                    )}
                  </Grid>
                  <Grid size={6}>
                    <Typography align={"right"}>
                      <Link onClick={showPrivacyDialog} href={"#"}>
                        {t("footer.privacy")}
                      </Link>
                    </Typography>
                  </Grid>
                </Grid>
              </Grid>
            </Box>
          </Container>
        </FooterGrid>
      </GridContainer>
    </Root>
  );
};

const AuthPageLayout = (props: AuthPageLayoutProps) => {
  const { app } = useParams<"app">();
  const theme = useTheme();
  const { data, error } = useQuery({
    queryKey: ["app-info", app],
    queryFn: () => {
      return BackendHttpClient.get<AppInfoResponse>(
        `/api/v1/app/info/${app}`,
        null,
        AuthMode.Off,
      );
    },
  });

  if (error)
    return (
      <CenteredTypography
        variant={"h1"}
        color={"error"}
        // the failure, announced: not a heading
        component={"div"}
        role={"alert"}
      >
        {error.message}
      </CenteredTypography>
    );
  if (!data) return <Loader />;

  // The app's look over IM's. IM saves a color as it was given, so one that
  // is missing or no color is left out and IM's stays, as does IM's mode for
  // one other than light or dark: MUI can't build a theme from them.
  const appTheme = data.data.attributes.config.theme;
  const primary = getPaletteColor(appTheme.primary);
  const secondary = getPaletteColor(appTheme.secondary);
  const backgroundColor = appTheme.background?.default;
  // A palette color, not a fill: the ActionButtons take text and hover from it
  // too, and components-care keeps both readable.
  const actionButtonColor =
    appTheme.components_care?.ui_kit?.action_button?.background_color;
  const hasActionButtonColor = isColor(actionButtonColor);
  const inner = {
    palette: {
      ...((appTheme.mode === "light" || appTheme.mode === "dark") && {
        mode: appTheme.mode,
      }),
      ...(primary && { primary }),
      ...(secondary && { secondary }),
      background: {
        ...(isColor(backgroundColor) && { default: backgroundColor }),
        advanced: appTheme.background?.advanced,
      },
      ...(hasActionButtonColor && {
        actionButton: theme.palette.augmentColor({
          color: { main: actionButtonColor },
          name: "actionButton",
        }),
      }),
    },
    ...(hasActionButtonColor && {
      components: {
        CcActionButton: { defaultProps: { color: "actionButton" } },
      },
    }),
  } as ThemeOptions;

  return (
    <AuthPageAppInfoContext.Provider value={data.data.attributes}>
      <ThemeProvider
        theme={() =>
          // always the light IM theme as base: the dark mode picked on the
          // account pages must not reach the login pages of the apps
          createTheme(
            deepAssign(
              {},
              getTheme(false) as Record<string, unknown>,
              inner as Record<string, unknown>,
            ),
          )
        }
      >
        <AuthPageLayoutInner {...props} />
      </ThemeProvider>
    </AuthPageAppInfoContext.Provider>
  );
};

export default React.memo(AuthPageLayout);

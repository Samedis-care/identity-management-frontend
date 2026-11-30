import { DataResponse } from "./Common";
import { Image } from "./models/Image";

/** A palette color of an app's login theme, as IM stores it */
export interface AppThemeColor {
  main?: string | null;
  light?: string | null;
  dark?: string | null;
}

export interface AppInfo {
  id: string;
  name: string;
  short_name: string;
  full_name: string;
  image: Image;
  auth_provider_hints: string[]; // md5(email domain)[]
  config: {
    url: string;
    uses_bearer_token: boolean;
    locales: string[];
    mailer: {
      from: string;
      reply_to: string;
    };
    /**
     * The look of the app's login pages. IM checks none of it: a color can be
     * left out, null, "" or text that is no color.
     */
    theme: {
      primary?: AppThemeColor;
      secondary?: AppThemeColor;
      background?: {
        default?: string | null;
        /** CSS background, e.g. a gradient, used instead of default */
        advanced?: string | null;
      };
      components_care?: {
        ui_kit?: {
          action_button?: {
            background_color?: string | null;
          };
        };
      };
      /** "light" or "dark" */
      mode?: string | null;
    };
  };
  contents: {
    id: string;
    name: string;
    url: string;
    version: number;
  }[];
}

export type AppInfoResponse = DataResponse<{
  id: string;
  type: "app_info";
  attributes: AppInfo;
}>;

import React from "react";
import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../../test/render";
import type {
  AppInfo,
  AppInfoResponse,
} from "../../../api/ident-services/AppInfo";
import AuthPageLayout from "./AuthPageLayout";

const APP_INFO: AppInfo = {
  id: "app",
  name: "app",
  short_name: "App",
  full_name: "The App",
  image: { large: null, medium: null, small: null },
  auth_provider_hints: [],
  config: {
    url: "https://app.example.com",
    uses_bearer_token: true,
    locales: ["en"],
    mailer: { from: "", reply_to: "" },
    theme: {},
  },
  contents: [],
};

vi.mock("../../../components-care/connectors/BackendHttpClient", () => ({
  default: {
    get: () =>
      Promise.resolve({
        data: { id: "app", type: "app_info", attributes: APP_INFO },
      } as AppInfoResponse),
  },
}));

describe("AuthPageLayout", () => {
  it("renders the page in one main landmark, the footer outside it", async () => {
    renderWithProviders(
      <AuthPageLayout>
        <div data-testid={"content"} />
      </AuthPageLayout>,
    );
    const content = await screen.findByTestId("content");
    const mains = screen.getAllByRole("main");
    expect(mains).toHaveLength(1);
    expect(mains[0]).toContainElement(content);
    expect(mains[0]).not.toContainElement(
      screen.getByRole("link", { name: "footer.privacy" }),
    );
  });
});

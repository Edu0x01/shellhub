const CREDENTIAL_PARAMS: ReadonlyMap<string, readonly string[]> = new Map([
  ["/login", ["token"]],
  ["/update-password", ["token"]],
  ["/confirm-email", ["token"]],
  ["/confirm-account", ["code"]],
  ["/accept-device", ["code"]],
  ["/accept-invite", ["invite"]],
  ["/sso-reauth", ["confirmation_code"]],
]);

const SSH_APPROVAL_CODE = /^(\/ssh-identities\/(?:new|confirm)\/)[^/]+/;

function credentialParams(url: URL | undefined): readonly string[] {
  const path = String(url?.pathname ?? "").replace(/\/+$/, "");
  return CREDENTIAL_PARAMS.get(path) ?? [];
}

function withoutApprovalCode(pathname: string): string {
  return String(pathname || "").replace(SSH_APPROVAL_CODE, "$1:code");
}

/**
 * startPendo boots the Pendo agent the snippet in index.html loads, once, with an anonymous
 * visitor; PendoIdentity names the visitor after sign-in. The location transforms keep the
 * credentials the console's links carry out of the URLs Pendo records: the session or email token
 * on the sign-in, password reset and email confirmation pages, the codes on the account
 * confirmation, device acceptance, invitation and SSO re-authentication pages, and the approval
 * code in an SSH identity approval path. The address the browser and the router see is unchanged.
 */
export function startPendo(): void {
  window.pendo?.initialize({
    visitor: { id: "" },
    location: {
      transforms: [
        {
          attr: "search",
          action: "ExcludeKeys",
          data: (_search, url) => credentialParams(url),
        },
        {
          attr: "pathname",
          action: "Replace",
          data: (pathname) => withoutApprovalCode(pathname),
        },
      ],
    },
  });
}

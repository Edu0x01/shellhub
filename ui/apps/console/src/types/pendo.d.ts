export {};

declare global {
  type PendoMetadataValue =
    | string
    | number
    | boolean
    | readonly string[]
    | null
    | undefined;

  interface PendoVisitor {
    id: string;
    [field: string]: PendoMetadataValue;
  }

  interface PendoAccount {
    id: string;
    [field: string]: PendoMetadataValue;
  }

  type PendoLocationTransform =
    | {
        attr: "search";
        action: "ExcludeKeys" | "AllowOnlyKeys";
        data: (search: string, url: URL) => readonly string[];
      }
    | {
        attr: "search" | "hash" | "pathname" | "hostname" | "href";
        action: "Replace";
        data: (value: string, url: URL) => string;
      };

  interface PendoIdentity {
    visitor: PendoVisitor;
    account?: PendoAccount;
  }

  interface PendoInitializeOptions extends PendoIdentity {
    location?: { transforms: PendoLocationTransform[] };
  }

  interface PendoAgent {
    initialize: (options: PendoInitializeOptions) => void;
    identify: (identity: PendoIdentity) => void;
    clearSession?: () => void;
  }

  interface Window {
    pendo?: PendoAgent;
  }
}

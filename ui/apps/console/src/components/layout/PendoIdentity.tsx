import { useEffect, useRef } from "react";
import type { Namespace } from "@/client";
import { useCurrentNamespace } from "@/hooks/useNamespaceRequests";
import { useUserInfo } from "@/hooks/useUserRequests";
import { useAuthStore } from "@/stores/authStore";

function pendoAccount(
  tenant: string,
  namespace: Namespace | null,
): PendoAccount {
  if (!namespace || namespace.tenant_id !== tenant) return { id: tenant };
  const subscription = namespace.billing?.subscription;
  return {
    id: tenant,
    name: namespace.name,
    namespaceType: namespace.type,
    createdAt: namespace.created_at,
    maxDevices: namespace.max_devices,
    devicesAcceptedCount: namespace.devices_accepted_count,
    devicesPendingCount: namespace.devices_pending_count,
    devicesRejectedCount: namespace.devices_rejected_count,
    devicesRemovedCount: namespace.devices_removed_count,
    billingStatus: subscription?.status,
    currentPeriodEnd: subscription?.current_period_end,
    sessionRecord: namespace.settings?.session_record,
    requireVerifiedDeviceKey: namespace.settings?.require_verified_device_key,
  };
}

/**
 * Names the Pendo visitor after the signed-in user, and the account after the namespace they are
 * signed into, once startPendo has booted the agent anonymously. It identifies again whenever
 * what it sends changes, such as on switching namespace or once the namespace has loaded, and
 * forgets what it sent on sign-out, where authStore's logout clears the Pendo session. Renders
 * nothing.
 */
export default function PendoIdentity() {
  const userId = useAuthStore((s) => s.userId);
  const email = useAuthStore((s) => s.email);
  const name = useAuthStore((s) => s.name);
  const username = useAuthStore((s) => s.username ?? s.user);
  const tenant = useAuthStore((s) => s.tenant);
  const role = useAuthStore((s) => s.role);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const mfaEnabled = useAuthStore((s) => s.mfaEnabled);
  const origin = useAuthStore((s) => s.origin);
  const onboardingSurvey = useAuthStore((s) => s.onboardingSurvey);

  const { namespace } = useCurrentNamespace();
  const { data: userInfo } = useUserInfo();
  const lastIdentityRef = useRef<string | null>(null);

  useEffect(() => {
    if (!userId) {
      lastIdentityRef.current = null;
      return;
    }

    const member = namespace?.members.find((m) => m.id === userId);
    const identity: PendoIdentity = {
      visitor: {
        id: userId,
        email: email ?? undefined,
        full_name: name ?? undefined,
        username: username ?? undefined,
        tenantId: tenant ?? undefined,
        role: role ?? undefined,
        status: member?.account_status,
        admin: isAdmin,
        mfaEnabled,
        authMethods: userInfo?.auth_methods,
        origin: origin ?? undefined,
        maxNamespaces: userInfo?.max_namespaces,
        onboardingSurvey: onboardingSurvey ?? undefined,
        awaitingApproval: member?.awaiting_approval,
      },
      ...(tenant ? { account: pendoAccount(tenant, namespace) } : {}),
    };

    const key = JSON.stringify(identity);
    if (lastIdentityRef.current === key) return;
    lastIdentityRef.current = key;
    window.pendo?.identify(identity);
  }, [
    userId,
    email,
    name,
    username,
    tenant,
    role,
    isAdmin,
    mfaEnabled,
    origin,
    onboardingSurvey,
    namespace,
    userInfo,
  ]);

  return null;
}

// A settings row can be missing: the exporter never writes defaults, because a row written by
// a node that has not yet received the cluster's settings replicates out and replaces them.
// A missing row therefore means the default: authorization on, no extra allowed users.
export function isMetricsReadAllowed(
  user,
  forceAuthorizationRecord,
  allowedUsersRecord,
) {
  const forceAuthorization = forceAuthorizationRecord?.value ?? true;
  if (forceAuthorization !== true) {
    return true;
  }

  const allowedUsers = allowedUsersRecord?.value ?? [];
  if (allowedUsers.length > 0) {
    return allowedUsers.some((allowedUser) => allowedUser === user?.username);
  }
  return user?.role?.role === "super_user";
}

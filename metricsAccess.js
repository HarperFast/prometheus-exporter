// The exporter never writes default settings: a row written by a node that has not yet received
// the cluster's settings replicates out and replaces them. A missing row means the default.

export function isAuthorizationForced(forceAuthorizationRecord) {
  return (forceAuthorizationRecord?.value ?? true) === true;
}

export function isUserAllowed(user, allowedUsersRecord) {
  const allowedUsers = allowedUsersRecord?.value;
  if (Array.isArray(allowedUsers) && allowedUsers.length > 0) {
    return allowedUsers.some((allowedUser) => allowedUser === user?.username);
  }
  return user?.role?.role === "super_user";
}

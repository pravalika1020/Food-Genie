const normalizeRole = (role) => {
  if (!role) {
    return "";
  }

  return String(role)
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
};

const getUserRole = (user) => {
  if (!user) {
    return "";
  }

  return normalizeRole(
    user.role ||
      user.userRole ||
      user.accountType ||
      user.type
  );
};

export const hasRole = (user, roles) => {
  const userRole = getUserRole(user);

  if (!userRole) {
    return false;
  }

  const allowedRoles = Array.isArray(roles)
    ? roles
    : [roles];

  return allowedRoles.some(
    (role) => normalizeRole(role) === userRole
  );
};

export const isAdmin = (user) => {
  return hasRole(user, [
    "admin",
    "super_admin",
    "administrator",
  ]);
};

export const isSuperAdmin = (user) => {
  return hasRole(user, [
    "super_admin",
    "superadmin",
  ]);
};

export const isRestaurantOwner = (user) => {
  return hasRole(user, [
    "restaurant_owner",
    "restaurantowner",
    "owner",
  ]);
};

export const isDeliveryPartner = (user) => {
  return hasRole(user, [
    "delivery_partner",
    "deliverypartner",
    "delivery",
  ]);
};

export const canManageRestaurants = (user) => {
  return isAdmin(user) || isRestaurantOwner(user);
};

export const canManageOrders = (user) => {
  return (
    isAdmin(user) ||
    isRestaurantOwner(user) ||
    isDeliveryPartner(user)
  );
};

export const canManageUsers = (user) => {
  return isAdmin(user);
};

export const canManageFoods = (user) => {
  return isAdmin(user) || isRestaurantOwner(user);
};

export const canManagePayments = (user) => {
  return isAdmin(user);
};

export const canManageSettings = (user) => {
  return isAdmin(user);
};

export const canAccessAnalytics = (user) => {
  return isAdmin(user) || isRestaurantOwner(user);
};

export const hasPermission = (
  user,
  permission
) => {
  if (!permission) {
    return false;
  }

  if (isAdmin(user)) {
    return true;
  }

  const permissions = Array.isArray(
    user?.permissions
  )
    ? user.permissions
    : [];

  return permissions.includes(permission);
};

export default {
  hasRole,
  isAdmin,
  isSuperAdmin,
  isRestaurantOwner,
  isDeliveryPartner,
  canManageRestaurants,
  canManageOrders,
  canManageUsers,
  canManageFoods,
  canManagePayments,
  canManageSettings,
  canAccessAnalytics,
  hasPermission,
};
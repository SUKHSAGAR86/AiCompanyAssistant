/**
 * Role-Based Access Control (RBAC) Middleware
 * @param  {...string} roles - Permitted roles (e.g. 'Super Admin', 'Admin', 'Department Manager')
 */
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User authentication required.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: User role "${req.user.role}" does not have sufficient permissions to access this resource.`
      });
    }

    next();
  };
};

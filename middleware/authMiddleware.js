const authenticateUser = (req, res, next) => {
    if (req.isAuthenticated && req.isAuthenticated()) return next();
    req.session.redirectTo = req.originalUrl;
    return res.redirect('/auth/login');
};

const authorize = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) return res.status(401).render('error', { message: 'Unauthorized', error: { status: 401 } });
        if (!allowedRoles.includes(req.user.role)) return res.status(403).render('error', { message: 'Forbidden', error: { status: 403 } });
        next();
    };
};

module.exports = { authenticateUser, authorize };

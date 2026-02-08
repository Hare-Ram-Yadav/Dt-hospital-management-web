const express = require('express');
const router = express.Router();
const passport = require('passport');
const authController = require('../controllers/authController');
const { registerValidation } = require('../middleware/validation');

router.get('/login', (req, res) => {
    const role = req.query.role;
    console.log('Login route - role parameter:', role);
    console.log('Query params:', req.query);
    res.render('auth/login', { pageTitle: 'Login', role });
});

router.post('/login', passport.authenticate('local', { failureRedirect: '/auth/login', failureMessage: true }), (req, res) => { const redirectUrl = req.session.redirectTo || `/${req.user.role}/dashboard`; delete req.session.redirectTo; res.redirect(redirectUrl); });

router.get('/register', (req, res) => {
    const role = req.query.role;
    res.render('auth/register', { pageTitle: 'Register', role });
});
router.post('/register', registerValidation, authController.registerPatient);

router.get('/logout', (req, res) => { req.logout((err) => { if (err) return res.status(500).json({ error: err.message }); res.redirect('/'); }); });

module.exports = router;

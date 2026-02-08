const Patient = require('../models/Patient');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');

exports.registerPatient = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).render('auth/register', { errors: errors.array(), pageTitle: 'Register' });
        }
        const { name, email, password, confirmPassword, phone, dateOfBirth, gender } = req.body;
        if (password !== confirmPassword) { req.session.errorMessage = ['Passwords do not match']; return res.redirect('/auth/register'); }
        const existingPatient = await Patient.findOne({ email });
        if (existingPatient) { req.session.errorMessage = ['Email already registered']; return res.redirect('/auth/register'); }
        const newPatient = new Patient({ name, email, password, phone, dateOfBirth, gender });
        await newPatient.save();
        req.session.successMessage = ['Registration successful! Please login.'];
        res.redirect('/auth/login');
    } catch (error) {
        console.error('Registration error:', error);
        req.session.errorMessage = ['Error during registration. Please try again.'];
        res.redirect('/auth/register');
    }
};

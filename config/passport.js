const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Admin = require('../models/Admin');

passport.use(new LocalStrategy({ usernameField: 'email', passwordField: 'password' }, async (email, password, done) => {
    try {
        let user = await Patient.findOne({ email }).select('+password');
        let role = 'patient';

        if (!user) {
            user = await Doctor.findOne({ email }).select('+password');
            role = 'doctor';
        }

        if (!user) {
            user = await Admin.findOne({ email }).select('+password');
            role = 'admin';
        }

        if (!user) return done(null, false, { message: 'Invalid email or password' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return done(null, false, { message: 'Invalid email or password' });

        user.role = role;
        return done(null, user);
    } catch (error) {
        return done(error);
    }
}));

passport.serializeUser((user, done) => {
    done(null, { id: user._id, role: user.role });
});

passport.deserializeUser(async (data, done) => {
    try {
        let user;
        if (data.role === 'patient') user = await Patient.findById(data.id);
        else if (data.role === 'doctor') user = await Doctor.findById(data.id);
        else if (data.role === 'admin') user = await Admin.findById(data.id);
        if (!user) return done(null, false);
        user.role = data.role;
        done(null, user);
    } catch (error) {
        done(error);
    }
});

module.exports = passport;

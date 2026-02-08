const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const dotenv = require('dotenv');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');

// Load environment variables
dotenv.config();

// Import configuration
const { connectDB } = require('./config/database');
require('./config/passport');

// Import routes
const authRoutes = require('./routes/auth');
const patientRoutes = require('./routes/patient');
const doctorRoutes = require('./routes/doctor');
const adminRoutes = require('./routes/admin');

// Import middleware
const { authenticateUser } = require('./middleware/authMiddleware');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// MIDDLEWARE CONFIGURATION
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://code.jquery.com"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://cdnjs.cloudflare.com", "https://fonts.gstatic.com"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'"]
        }
    }
}));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

app.use(session({
    secret: process.env.SESSION_SECRET || 'hospital-secret-key',
    resave: false,
    saveUninitialized: true,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI || 'mongodb://localhost:27017/hospital_db',
        collectionName: 'sessions',
        ttl: 24 * 60 * 60
    }),
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24
    }
}));

app.use(passport.initialize());
app.use(passport.session());

app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Disable view caching in development
if (process.env.NODE_ENV !== 'production') {
    app.set('view cache', false);
}

app.use(express.static(path.join(__dirname, 'public')));

// Global middleware for messages
app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    res.locals.user = req.user; // Make user available in all views
    res.locals.messages = {
        success: req.session.successMessage || [],
        error: req.session.errorMessage || [],
        warning: req.session.warningMessage || [],
        info: req.session.infoMessage || []
    };
    req.session.successMessage = [];
    req.session.errorMessage = [];
    req.session.warningMessage = [];
    req.session.infoMessage = [];
    next();
});

// Routes
app.get('/', (req, res) => {
    res.render('index', { pageTitle: 'Home', user: req.user });
});

app.use('/auth', authRoutes);
app.use('/patient', patientRoutes);
app.use('/doctor', authenticateUser, doctorRoutes);
app.use('/admin', authenticateUser, adminRoutes);

// 404
app.use((req, res) => {
    res.status(404).render('error', {
        message: 'Page not found',
        error: { status: 404, message: 'The page you are looking for does not exist.' },
        user: req.user
    });
});

// Error handler
app.use((err, req, res, next) => {
    const status = err.status || 500;
    const message = err.message || 'Internal Server Error';
    console.error(`[ERROR] ${status}: ${message}`);
    console.error(err.stack);
    res.status(status).render('error', { message, error: { status, message }, user: req.user });
});

const startServer = async () => {
    try {
        await connectDB();
        // Seed default admin if missing
        try {
            const Admin = require('./models/Admin');
            const adminEmail = process.env.ADMIN_EMAIL || 'admin@hospital.com';
            const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
            const existing = await Admin.findOne({ email: adminEmail });
            if (!existing) {
                const admin = new Admin({ name: 'Administrator', email: adminEmail, password: adminPassword });
                await admin.save();
                console.log('✅ Default admin created:', adminEmail);
            }
        } catch (seedErr) {
            console.warn('Admin seeding skipped:', seedErr.message);
        }
        console.log('✅ MongoDB connected successfully');
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

startServer();

module.exports = app;

const express = require('express');
const router = express.Router();
const { authenticateUser, authorize } = require('../middleware/authMiddleware');
const patientController = require('../controllers/patientController');

router.use(authenticateUser, authorize(['patient']));
router.get('/dashboard', patientController.getDashboard);
router.get('/treatments', patientController.getTreatments);
router.post('/register-treatment/:treatmentId', patientController.registerTreatment);
router.get('/bills', patientController.getBills);
router.get('/bills/:billId', patientController.getBillDetail);
router.get('/payment/:billId', patientController.getPaymentPage);
router.post('/payment', patientController.initiatePayment);
router.get('/payment-status/:paymentId', patientController.checkPaymentStatus);
router.get('/profile', patientController.getProfile);
router.put('/profile', patientController.updateProfile);

// Appointments
router.get('/appointments', patientController.getAppointments);
router.post('/appointments', patientController.bookAppointment);

// Prescriptions
router.get('/prescriptions', patientController.getPrescriptions);

module.exports = router;

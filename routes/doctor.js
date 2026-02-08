const express = require('express');
const router = express.Router();
const { authorize } = require('../middleware/authMiddleware');
const doctorController = require('../controllers/doctorController');

router.use(authorize(['doctor']));
router.get('/dashboard', doctorController.getDashboard);
router.get('/patients', doctorController.getPatients);
router.get('/patients/:id', doctorController.getPatientDetail); // New route
router.post('/bills', doctorController.createBill); // Updated to handle form post
router.get('/bills', doctorController.getBills);
router.post('/bills/:billId/generate-token', doctorController.generateToken);

router.get('/appointments', doctorController.getAppointments);
router.post('/appointments/:id/status', doctorController.updateAppointmentStatus);
router.get('/prescriptions', doctorController.getPrescriptions); // Added missing route

module.exports = router;

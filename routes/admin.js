const express = require('express');
const router = express.Router();
const { authorize } = require('../middleware/authMiddleware');
const adminController = require('../controllers/adminController');

router.use(authorize(['admin']));
router.get('/dashboard', adminController.getDashboard);
router.post('/register-doctor', adminController.registerDoctor);
router.get('/doctors', adminController.getDoctors);
router.post('/doctors/:id/delete', adminController.deleteDoctor);
router.get('/patients', adminController.getPatients);
router.post('/patients/:id/delete', adminController.deletePatient);
router.get('/bills', adminController.getBills);
router.get('/bills/create', adminController.getCreateBillPage);
router.post('/bills/create', adminController.createBill);
router.get('/payments', adminController.getPayments);
router.post('/payments/:paymentId/approve', adminController.approvePayment);

module.exports = router;

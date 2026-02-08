const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Bill = require('../models/Bill');
const Payment = require('../models/Payment');
const bcrypt = require('bcryptjs');

exports.getDashboard = async (req, res) => {
    try {
        const totalPatients = await Patient.countDocuments();
        const totalDoctors = await Doctor.countDocuments();
        const totalBills = await Bill.countDocuments();
        const totalRevenue = await Bill.aggregate([{ $group: { _id: null, total: { $sum: '$finalAmount' } } }]);
        res.render('admin/dashboard', { pageTitle: 'Admin Dashboard', totalPatients, totalDoctors, totalBills, totalRevenue: totalRevenue[0]?.total || 0 });
    } catch (error) { res.status(500).render('error', { message: 'Error loading dashboard', error }); }
};

exports.registerDoctor = async (req, res) => { try { const { name, email, password, phone, specialization, registrationNumber, experience } = req.body; const existingDoctor = await Doctor.findOne({ email }); if (existingDoctor) { req.session.errorMessage = ['Email already registered']; return res.redirect('/admin/doctors'); } const doctor = new Doctor({ name, email, password, phone, specialization, registrationNumber, experience }); await doctor.save(); req.session.successMessage = ['Doctor registered successfully']; res.redirect('/admin/doctors'); } catch (error) { req.session.errorMessage = ['Error registering doctor']; res.redirect('/admin/doctors'); } };

exports.getDoctors = async (req, res) => { try { const doctors = await Doctor.find(); res.render('admin/doctors', { pageTitle: 'Manage Doctors', doctors }); } catch (error) { res.status(500).render('error', { message: 'Error loading doctors', error }); } };

exports.getPatients = async (req, res) => { try { const patients = await Patient.find(); res.render('admin/patients', { pageTitle: 'Manage Patients', patients }); } catch (error) { res.status(500).render('error', { message: 'Error loading patients', error }); } };

exports.deletePatient = async (req, res) => {
    try {
        await Patient.findByIdAndDelete(req.params.id);
        req.session.successMessage = ['Patient deleted successfully'];
        res.redirect('/admin/patients');
    } catch (error) {
        req.session.errorMessage = ['Error deleting patient'];
        res.redirect('/admin/patients');
    }
};

exports.deleteDoctor = async (req, res) => {
    try {
        await Doctor.findByIdAndDelete(req.params.id);
        req.session.successMessage = ['Doctor deleted successfully'];
        res.redirect('/admin/doctors');
    } catch (error) {
        req.session.errorMessage = ['Error deleting doctor'];
        res.redirect('/admin/doctors');
    }
};

exports.getBills = async (req, res) => {
    try {
        const bills = await Bill.find()
            .populate('patientId', 'name email')
            .populate('doctorId', 'name')
            .sort({ createdAt: -1 });
        res.render('admin/bills', { pageTitle: 'Manage Bills', bills });
    } catch (error) {
        res.status(500).render('error', { message: 'Error loading bills', error });
    }
};

exports.getCreateBillPage = async (req, res) => {
    try {
        // Fetch patients to select from
        const patients = await Patient.find({}, 'name email registeredTreatments');
        // Fetch all treatments (active) for reference or selection if needed, 
        // though we ideally want to bill for a registered treatment.
        // For simplicity, we'll let admin fetch patients and their registered treatments client-side or we pass them all.
        res.render('admin/create-bill', { pageTitle: 'Create New Bill', patients });
    } catch (error) {
        res.status(500).render('error', { message: 'Error loading create bill page', error });
    }
};

exports.createBill = async (req, res) => {
    try {
        const { patientId, doctorId, amount, description } = req.body;

        // Basic validation
        if (!patientId || !amount) {
            req.session.errorMessage = ['Patient and Amount are required'];
            return res.redirect('/admin/bills/create');
        }

        const bill = new Bill({
            billNumber: 'BILL-' + Date.now(),
            patientId,
            doctorId: doctorId || undefined, // Use undefined to let mongoose handle optional
            totalAmount: amount, // Required by schema
            finalAmount: amount,
            status: 'unpaid',
            paymentStatus: 'pending',
            description: description || 'Medical Services'
        });

        await bill.save();

        // Add bill to patient's record
        await Patient.findByIdAndUpdate(patientId, { $push: { bills: bill._id } });

        req.session.successMessage = ['Bill created successfully'];
        res.redirect('/admin/bills');
    } catch (error) {
        console.error(error);
        req.session.errorMessage = ['Error creating bill'];
        res.redirect('/admin/bills/create');
    }
};

exports.approvePayment = async (req, res) => { try { const { paymentId } = req.params; const payment = await Payment.findByIdAndUpdate(paymentId, { paymentStatus: 'success', approvalStatus: 'approved', approvedBy: req.user._id, approvalDate: new Date() }, { new: true }); const bill = await Bill.findByIdAndUpdate(payment.billId, { paymentStatus: 'success' }); req.session.successMessage = ['Payment approved successfully']; res.redirect('/admin/payments'); } catch (error) { req.session.errorMessage = ['Error approving payment']; res.redirect('/admin/payments'); } };

exports.getPayments = async (req, res) => { try { const payments = await Payment.find().populate('patientId', 'name').populate('billId', 'billNumber amount').sort({ createdAt: -1 }); res.render('admin/payments', { pageTitle: 'Manage Payments', payments }); } catch (error) { res.status(500).render('error', { message: 'Error loading payments', error }); } };

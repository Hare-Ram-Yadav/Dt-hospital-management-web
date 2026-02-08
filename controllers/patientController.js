const Patient = require('../models/Patient');
const Bill = require('../models/Bill');
const Payment = require('../models/Payment');
const Treatment = require('../models/Treatment');

exports.getDashboard = async (req, res) => {
    try {
        const patient = await Patient.findById(req.user._id).populate('bills').populate('registeredTreatments');
        const totalBills = patient.bills.length;
        const pendingPayments = await Payment.countDocuments({ patientId: req.user._id, paymentStatus: 'pending' });
        res.render('patient/dashboard', { pageTitle: 'Patient Dashboard', patient, totalBills, pendingPayments });
    } catch (error) { console.error(error); res.status(500).render('error', { message: 'Error loading dashboard', error }); }
};

exports.getTreatments = async (req, res) => {
    try { const treatments = await Treatment.find({ isActive: true }); const registeredTreatments = req.user.registeredTreatments || []; res.render('patient/treatments', { pageTitle: 'Available Treatments', treatments, registeredTreatments }); } catch (error) { res.status(500).render('error', { message: 'Error loading treatments', error }); }
};

exports.registerTreatment = async (req, res) => {
    try {
        const { treatmentId } = req.params;
        const treatment = await Treatment.findById(treatmentId);
        if (!treatment) { req.session.errorMessage = ['Treatment not found']; return res.redirect('/patient/treatments'); }
        const patient = await Patient.findById(req.user._id);
        const alreadyRegistered = patient.registeredTreatments.some(t => t.treatmentId.toString() === treatmentId);
        if (alreadyRegistered) { req.session.warningMessage = ['You are already registered for this treatment']; return res.redirect('/patient/treatments'); }
        patient.registeredTreatments.push({ treatmentId, treatmentName: treatment.name, registrationDate: new Date() });
        await patient.save();
        req.session.successMessage = ['Treatment registered successfully'];
        res.redirect('/patient/treatments');
    } catch (error) { res.status(500).render('error', { message: 'Error registering treatment', error }); }
};

exports.getBills = async (req, res) => { try { const bills = await Bill.find({ patientId: req.user._id }).populate('doctorId').sort({ createdAt: -1 }); res.render('patient/bills', { pageTitle: 'My Bills', bills }); } catch (error) { res.status(500).render('error', { message: 'Error loading bills', error }); } };

exports.getBillDetail = async (req, res) => { try { const bill = await Bill.findById(req.params.billId).populate('patientId').populate('doctorId'); if (!bill || bill.patientId._id.toString() !== req.user._id.toString()) { req.session.errorMessage = ['Bill not found']; return res.redirect('/patient/bills'); } res.render('patient/bill-detail', { pageTitle: 'Bill Details', bill }); } catch (error) { res.status(500).render('error', { message: 'Error loading bill', error }); } };

exports.getPaymentPage = async (req, res) => {
    try {
        const bill = await Bill.findById(req.params.billId).populate('doctorId');
        if (!bill || bill.patientId.toString() !== req.user._id.toString()) {
            req.session.errorMessage = ['Unauthorized access to bill'];
            return res.redirect('/patient/bills');
        }
        res.render('patient/payment', { pageTitle: 'Make Payment', bill, upiId: process.env.UPI_ID || '9693840457@ybl' });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { message: 'Error loading payment page', error });
    }
};

exports.initiatePayment = async (req, res) => {
    try {
        const { billId } = req.body;
        const bill = await Bill.findById(billId);

        if (!bill) {
            req.session.errorMessage = ['Bill not found'];
            return res.redirect('/patient/bills');
        }

        const payment = new Payment({
            billId,
            patientId: req.user._id,
            amount: bill.finalAmount,
            paymentMethod: 'UPI',
            upiId: process.env.UPI_ID || '9693840457@ybl',
            transactionId: `TXN-${Date.now()}`,
            paymentStatus: 'pending' // Initial status
        });

        await payment.save();

        // Update bill status to processing/pending verification
        bill.paymentStatus = 'processing';
        await bill.save();

        req.session.successMessage = ['Payment initiated successfully! Waiting for admin approval.'];
        res.redirect('/patient/bills');
    } catch (error) {
        console.error(error);
        req.session.errorMessage = ['Error processing payment: ' + error.message];
        res.redirect('/patient/bills');
    }
};

exports.checkPaymentStatus = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.paymentId);
        if (!payment) return res.status(404).json({ error: 'Payment not found' });
        res.json({ status: payment.paymentStatus, approvalStatus: payment.approvalStatus });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getProfile = async (req, res) => { try { const patient = await Patient.findById(req.user._id); res.render('patient/profile', { pageTitle: 'My Profile', patient }); } catch (error) { res.status(500).render('error', { message: 'Error loading profile', error }); } };

exports.updateProfile = async (req, res) => {
    try {
        const { name, phone, bloodType, address, emergencyContact, medicalHistory } = req.body;

        // Prepare update object
        const updateData = { name, phone };

        // Add optional fields if provided
        if (bloodType) updateData.bloodType = bloodType;
        if (address) updateData.address = address;
        if (emergencyContact) updateData.emergencyContact = emergencyContact;

        // Handle medical history arrays (convert comma-separated strings to arrays)
        if (medicalHistory) {
            updateData.medicalHistory = {
                allergies: medicalHistory.allergies ? medicalHistory.allergies.split(',').map(s => s.trim()).filter(s => s) : [],
                medications: medicalHistory.medications ? medicalHistory.medications.split(',').map(s => s.trim()).filter(s => s) : [],
                pastIllnesses: medicalHistory.pastIllnesses ? medicalHistory.pastIllnesses.split(',').map(s => s.trim()).filter(s => s) : [],
                surgeries: medicalHistory.surgeries ? medicalHistory.surgeries.split(',').map(s => s.trim()).filter(s => s) : []
            };
        }

        await Patient.findByIdAndUpdate(req.user._id, updateData, { new: true, runValidators: true });
        req.session.successMessage = ['Profile updated successfully'];
        res.redirect('/patient/profile');
    } catch (error) {
        console.error('Profile update error:', error);
        req.session.errorMessage = ['Error updating profile'];
        res.redirect('/patient/profile');
    }
};

// Appointments
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

exports.getAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({ patientId: req.user._id })
            .populate('doctorId', 'name specialization officeAddress')
            .sort({ date: 1 }); // Ascending order (future first)

        const doctors = await Doctor.find({ isActive: true }, 'name specialization availability');

        res.render('patient/appointments', { pageTitle: 'My Appointments', appointments, doctors });
    } catch (error) {
        res.status(500).render('error', { message: 'Error loading appointments', error });
    }
};

exports.bookAppointment = async (req, res) => {
    try {
        const { doctorId, date, time, reason, type } = req.body;

        const appointment = new Appointment({
            patientId: req.user._id,
            doctorId,
            date,
            time,
            reason,
            type
        });

        await appointment.save();
        req.session.successMessage = ['Appointment request sent successfully'];
        res.redirect('/patient/appointments');
    } catch (error) {
        req.session.errorMessage = ['Error booking appointment: ' + error.message];
        res.redirect('/patient/appointments');
    }
};

// Prescriptions
const Prescription = require('../models/Prescription');

exports.getPrescriptions = async (req, res) => {
    try {
        const prescriptions = await Prescription.find({ patientId: req.user._id })
            .populate('doctorId', 'name specialization')
            .sort({ date: -1 });

        res.render('patient/prescriptions', { pageTitle: 'My Prescriptions', prescriptions });
    } catch (error) {
        res.status(500).render('error', { message: 'Error loading prescriptions', error });
    }
};

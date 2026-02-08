const Patient = require('../models/Patient');
const Bill = require('../models/Bill');
const Treatment = require('../models/Treatment');
const Doctor = require('../models/Doctor');

exports.getDashboard = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.user._id);
        const patientCount = doctor.patients ? doctor.patients.length : 0;
        const pendingBills = await Bill.countDocuments({ doctorId: req.user._id, billStatus: 'draft' });
        res.render('doctor/dashboard', { pageTitle: 'Doctor Dashboard', doctor, patientCount, pendingBills });
    } catch (error) { res.status(500).render('error', { message: 'Error loading dashboard', error }); }
};

const Prescription = require('../models/Prescription');

exports.getPrescriptions = async (req, res) => {
    try {
        const prescriptions = await Prescription.find({ doctorId: req.user._id })
            .populate('patientId', 'name age gender')
            .sort({ date: -1 });
        res.render('doctor/prescriptions', { pageTitle: 'Issued Prescriptions', prescriptions });
    } catch (error) {
        res.status(500).render('error', { message: 'Error loading prescriptions', error });
    }
};

exports.getPatients = async (req, res) => {
    try {
        const patients = await Patient.find().limit(50);
        res.render('doctor/patients', { pageTitle: 'Patients', patients });
    } catch (error) {
        res.status(500).render('error', { message: 'Error loading patients', error });
    }
};

exports.getPatientDetail = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) return res.status(404).render('error', { message: 'Patient not found' });

        // Fetch specific treatments or all treatments available for selection
        const treatments = await Treatment.find({ isActive: true });

        res.render('doctor/patient-detail', {
            pageTitle: `Treat Patient: ${patient.name}`,
            patient,
            treatments
        });
    } catch (error) {
        res.status(500).render('error', { message: 'Error loading patient details', error });
    }
};

exports.createBill = async (req, res) => {
    try {
        const { patientId, treatments, totalAmount, notes } = req.body;

        // Ensure treatments is an array even if single item selected
        let selectedTreatments = [];
        if (treatments) {
            // If it's a string (single ID), make it an array. If it's already an array/object, process it.
            // However, the form will likely send an array of treatment IDs or JSON strings.
            // Let's assume the frontend sends an array of treatment objects or we re-fetch them.
            // For robust handling, let's say the UI sends an array of treatment IDs.

            // Simplified logic: Expecting `treatments` to be an array of IDs from checkboxes
            const treatmentIds = Array.isArray(treatments) ? treatments : [treatments];

            // Fetch validation details
            const dbTreatments = await Treatment.find({ _id: { $in: treatmentIds } });

            selectedTreatments = dbTreatments.map(t => ({
                treatmentId: t._id,
                treatmentName: t.name,
                description: t.description,
                charge: t.baseCharge
            }));
        }

        const calculatedTotal = selectedTreatments.reduce((sum, t) => sum + t.charge, 0);

        const bill = new Bill({
            patientId,
            doctorId: req.user._id,
            treatments: selectedTreatments,
            totalAmount: calculatedTotal,
            finalAmount: calculatedTotal,
            notes,
            billStatus: 'generated',
            paymentStatus: 'pending'
        });

        await bill.save();

        // Add bill to patient record
        await Patient.findByIdAndUpdate(patientId, { $push: { bills: bill._id } });

        // Handle Prescriptions
        const { medicines, diagnosis } = req.body;
        if (medicines && medicines.length > 0) {
            // Need to parse medicines as they might come as individual fields if dynamically added,
            // or as a JSON string, or as arrays of fields (name[], dosage[] etc).
            // Convention: Let's assume the frontend sends arrays: medicine_name[], medicine_dosage[] etc.

            const medNames = req.body.medicine_name;
            let formattedMedicines = [];

            if (medNames) {
                const names = Array.isArray(medNames) ? medNames : [medNames];
                const dosages = Array.isArray(req.body.medicine_dosage) ? req.body.medicine_dosage : [req.body.medicine_dosage];
                const frequencies = Array.isArray(req.body.medicine_frequency) ? req.body.medicine_frequency : [req.body.medicine_frequency];
                const durations = Array.isArray(req.body.medicine_duration) ? req.body.medicine_duration : [req.body.medicine_duration];
                const instructions = Array.isArray(req.body.medicine_instruction) ? req.body.medicine_instruction : [req.body.medicine_instruction];

                formattedMedicines = names.map((name, index) => ({
                    name,
                    dosage: dosages[index] || '',
                    frequency: frequencies[index] || '',
                    duration: durations[index] || '',
                    instructions: instructions[index] || ''
                })).filter(m => m.name); // Filter empty entries
            }

            if (formattedMedicines.length > 0) {
                const Prescription = require('../models/Prescription');
                const prescription = new Prescription({
                    patientId,
                    doctorId: req.user._id,
                    medicines: formattedMedicines,
                    diagnosis: diagnosis || notes,
                    notes: notes
                });
                await prescription.save();
            }
        }

        req.session.successMessage = ['Treatment updated, Bill generated, and Prescription saved.'];
        res.redirect('/doctor/bills');
    } catch (error) {
        console.error(error);
        req.session.errorMessage = ['Error processing request: ' + error.message];
        res.redirect('back');
    }
};

const Appointment = require('../models/Appointment');

exports.getAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({ doctorId: req.user._id })
            .populate('patientId', 'name gender age phone')
            .sort({ date: 1 });
        res.render('doctor/appointments', { pageTitle: 'My Appointments', appointments });
    } catch (error) {
        res.status(500).render('error', { message: 'Error loading appointments', error });
    }
};

exports.updateAppointmentStatus = async (req, res) => {
    try {
        const { status } = req.body;
        await Appointment.findByIdAndUpdate(req.params.id, { status });
        req.session.successMessage = ['Appointment status updated'];
        res.redirect('/doctor/appointments');
    } catch (error) {
        req.session.errorMessage = ['Error updating appointment'];
        res.redirect('/doctor/appointments');
    }
};

exports.getBills = async (req, res) => {
    try {
        const bills = await Bill.find({ doctorId: req.user._id })
            .populate('patientId')
            .sort({ createdAt: -1 });
        res.render('doctor/bills', { pageTitle: 'My Issued Bills', bills });
    } catch (error) {
        res.status(500).render('error', { message: 'Error loading bills', error });
    }
};

exports.generateToken = async (req, res) => {
    try {
        const bill = await Bill.findById(req.params.billId);
        if (!bill) return res.status(404).json({ error: 'Bill not found' });

        bill.billStatus = 'issued';
        bill.tokenNumber = Math.random().toString(36).substring(2, 8).toUpperCase();
        await bill.save();

        res.json({ success: true, tokenNumber: bill.tokenNumber });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

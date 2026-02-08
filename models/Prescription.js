const mongoose = require('mongoose');

const PrescriptionSchema = new mongoose.Schema({
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' }, // Optional, can be linked to an appointment
    medicines: [{
        name: { type: String, required: true },
        dosage: { type: String, required: true }, // e.g., "500mg"
        frequency: { type: String, required: true }, // e.g., "1-0-1" (Morning-Afternoon-Night)
        duration: { type: String, required: true }, // e.g., "5 days"
        instructions: String // e.g., "After food"
    }],
    diagnosis: String,
    notes: String,
    date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Prescription', PrescriptionSchema);

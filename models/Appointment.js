const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true }, // Store as "09:00", "14:30" etc.
    type: { type: String, enum: ['Consultation', 'Follow-up', 'Emergency', 'Routine Checkup'], default: 'Consultation' },
    status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
    reason: String,
    notes: String
}, { timestamps: true });

module.exports = mongoose.model('Appointment', AppointmentSchema);

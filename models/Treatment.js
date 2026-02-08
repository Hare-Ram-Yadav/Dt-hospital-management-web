const mongoose = require('mongoose');

const TreatmentSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    description: String,
    category: { type: String, enum: ['Consultation','Surgery','Therapy','Diagnostic','Medication','Procedure'], required: true },
    baseCharge: { type: Number, required: true },
    duration: String,
    requiredSpecialization: String,
    isActive: { type: Boolean, default: true }
});

module.exports = mongoose.model('Treatment', TreatmentSchema);

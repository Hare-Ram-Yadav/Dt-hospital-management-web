const mongoose = require('mongoose');

const BillSchema = new mongoose.Schema({
    billNumber: { type: String, unique: true, default: () => `BILL-${Date.now()}-${Math.random().toString(36).substr(2, 9)}` },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: false },
    treatments: [{ treatmentId: mongoose.Schema.Types.ObjectId, treatmentName: String, description: String, charge: Number }],
    totalAmount: { type: Number, required: true },
    discountPercentage: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    finalAmount: { type: Number, required: true },
    tokenNumber: { type: String, unique: true, default: () => Math.random().toString(36).substring(2, 8).toUpperCase() },
    notes: String,
    description: String, // Added field for generic bill description
    billStatus: { type: String, enum: ['draft', 'generated', 'issued', 'paid', 'cancelled'], default: 'draft' },
    paymentStatus: { type: String, enum: ['pending', 'processing', 'success', 'failed', 'cancelled'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('Bill', BillSchema);

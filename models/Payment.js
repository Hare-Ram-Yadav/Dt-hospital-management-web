const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
    billId: { type: mongoose.Schema.Types.ObjectId, ref: 'Bill', required: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['UPI','Credit Card','Debit Card','Cash','Bank Transfer'], default: 'UPI' },
    transactionId: { type: String, unique: true },
    upiId: String,
    paymentStatus: { type: String, enum: ['pending','processing','success','failed','cancelled'], default: 'pending' },
    approvalStatus: { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
    approvedBy: mongoose.Schema.Types.ObjectId,
    paymentDate: Date,
}, { timestamps: true });

module.exports = mongoose.model('Payment', PaymentSchema);

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const PatientSchema = new mongoose.Schema({
    name: { type: String, required: [true, 'Please provide a name'], trim: true, maxlength: 100 },
    email: { type: String, required: [true, 'Please provide an email'], unique: true, lowercase: true },
    password: { type: String, required: [true, 'Please provide a password'], minlength: 6, select: false },
    phone: { type: String, required: [true, 'Please provide a phone number'], maxlength: 15 },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, enum: ['Male','Female','Other'], required: true },
    address: { street: String, city: String, state: String, zipCode: String, country: String },
    bloodType: { type: String },
    emergencyContact: { name: String, relationship: String, phone: String },
    medicalHistory: { allergies: [String], medications: [String], pastIllnesses: [String], surgeries: [String] },
    registeredTreatments: [{ treatmentId: mongoose.Schema.Types.ObjectId, treatmentName: String, registrationDate: Date, status: { type: String, enum: ['pending','active','completed'], default: 'pending' } }],
    bills: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Bill' }],
    payments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Payment' }],
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

PatientSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    try { const salt = await bcrypt.genSalt(10); this.password = await bcrypt.hash(this.password, salt); next(); } catch (error) { next(error); }
});

PatientSchema.methods.comparePassword = async function(enteredPassword) { return await bcrypt.compare(enteredPassword, this.password); };
PatientSchema.methods.toJSON = function() { const obj = this.toObject(); delete obj.password; return obj; };

module.exports = mongoose.model('Patient', PatientSchema);

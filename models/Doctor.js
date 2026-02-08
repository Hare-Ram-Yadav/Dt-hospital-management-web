const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const DoctorSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6, select: false },
    phone: { type: String, required: true },
    specialization: { type: String, required: true },
    qualifications: [String],
    registrationNumber: { type: String, unique: true, required: true },
    experience: { type: Number, required: true },
    patients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Patient' }],
    bills: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Bill' }],
    availability: { monday: { from: String, to: String }, tuesday: { from: String, to: String } },
    officeAddress: String,
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

DoctorSchema.pre('save', async function(next) { if (!this.isModified('password')) return next(); try { const salt = await bcrypt.genSalt(10); this.password = await bcrypt.hash(this.password, salt); next(); } catch (error) { next(error); } });
DoctorSchema.methods.comparePassword = async function(enteredPassword) { return await bcrypt.compare(enteredPassword, this.password); };

module.exports = mongoose.model('Doctor', DoctorSchema);

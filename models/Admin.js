const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const AdminSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role: { type: String, default: 'admin' }
}, { timestamps: true });

AdminSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    try { const salt = await bcrypt.genSalt(10); this.password = await bcrypt.hash(this.password, salt); next(); } catch (err) { next(err); }
});

AdminSchema.methods.comparePassword = async function(pass) { return await bcrypt.compare(pass, this.password); };
module.exports = mongoose.model('Admin', AdminSchema);

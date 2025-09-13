const mongoose = require('mongoose');

// Book Schema
const BookSchema = new mongoose.Schema({
	title: { type: String, required: true },
	author: { type: String, required: true },
	isbn: { type: String, required: true, unique: true },
	genre: { type: String, required: true },
	publishedYear: { type: Number, required: true },
	description: { type: String, required: true },
	available: { type: Boolean, default: true },
	totalCopies: { type: Number, required: true, min: 1 },
	availableCopies: { type: Number, required: true, min: 0 }
});

// Add text index for search
BookSchema.index({ title: 'text', author: 'text', description: 'text' });

const Book = mongoose.model('Book', BookSchema);

// Borrow Log Schema
const BorrowLogSchema = new mongoose.Schema({
	book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
	borrowerName: { type: String, required: true },
	borrowerEmail: { type: String, required: true },
	borrowDate: { type: Date, default: Date.now },
	dueDate: { type: Date, required: true },
	returnDate: { type: Date },
	status: { type: String, enum: ['borrowed', 'returned', 'overdue'], default: 'borrowed' },
	fineAmount: { type: Number, default: 0 }
});

// Add indexes for better performance
BorrowLogSchema.index({ book: 1 });
BorrowLogSchema.index({ status: 1 });
BorrowLogSchema.index({ book: 1, status: 1 });

const BorrowLog = mongoose.model('BorrowLog', BorrowLogSchema);

module.exports = { Book, BorrowLog };
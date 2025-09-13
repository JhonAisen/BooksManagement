const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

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

// Helper function to update overdue status
async function updateOverdueStatus() {
	const now = new Date();
	await BorrowLog.updateMany(
		{ status: 'borrowed', dueDate: { $lt: now } },
		{ status: 'overdue' }
	);
}

// Create book
router.post('/books', async (req, res) => {
	try {
		const { title, author, isbn, genre, publishedYear, description, totalCopies } = req.body;
		const book = new Book({
			title,
			author,
			isbn,
			genre,
			publishedYear,
			description,
			totalCopies,
			availableCopies: totalCopies,
			available: totalCopies > 0
		});
		await book.save();
		res.status(201).json(book);
	} catch (err) {
		res.status(400).json({ error: err.message });
	}
});

// Get books with search and filter
router.get('/books', async (req, res) => {
	try {
		const { q, available, genre, page = 1, limit = 20 } = req.query;
		const query = {};

		// Text search
		if (q) {
			query.$text = { $search: q };
		}

		// Filter by availability
		if (available !== undefined) {
			query.available = available === 'true';
		}

		// Filter by genre
		if (genre) {
			query.genre = new RegExp(genre, 'i');
		}

		const pageNum = Math.max(parseInt(page, 10) || 1, 1);
		const pageSize = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

		const [items, total] = await Promise.all([
			Book.find(query)
				.sort(q ? { score: { $meta: 'textScore' } } : { title: 1 })
				.skip((pageNum - 1) * pageSize)
				.limit(pageSize),
			Book.countDocuments(query),
		]);

		res.json({ items, total, page: pageNum, limit: pageSize });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Get single book
router.get('/books/:id', async (req, res) => {
	try {
		const book = await Book.findById(req.params.id);
		if (!book) return res.status(404).json({ error: 'Book not found' });
		res.json(book);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Update book
router.put('/books/:id', async (req, res) => {
	try {
		const { title, author, isbn, genre, publishedYear, description, totalCopies } = req.body;
		
		// Get current book to calculate new available copies
		const currentBook = await Book.findById(req.params.id);
		if (!currentBook) return res.status(404).json({ error: 'Book not found' });
		
		// Calculate currently borrowed copies
		const currentlyBorrowed = currentBook.totalCopies - currentBook.availableCopies;
		const newTotalCopies = totalCopies || currentBook.totalCopies;
		
		// Validate that we can't reduce total copies below currently borrowed
		if (newTotalCopies < currentlyBorrowed) {
			return res.status(400).json({ 
				error: `Cannot reduce total copies to ${newTotalCopies}. ${currentlyBorrowed} copies are currently borrowed.` 
			});
		}
		
		const newAvailableCopies = newTotalCopies - currentlyBorrowed;
		const newAvailable = newAvailableCopies > 0;
		
		const book = await Book.findByIdAndUpdate(
			req.params.id,
			{ 
				title, 
				author, 
				isbn, 
				genre, 
				publishedYear, 
				description, 
				totalCopies: newTotalCopies,
				availableCopies: newAvailableCopies,
				available: newAvailable
			},
			{ new: true, runValidators: true }
		);
		if (!book) return res.status(404).json({ error: 'Book not found' });
		res.json(book);
	} catch (err) {
		res.status(400).json({ error: err.message });
	}
});

// Delete book
router.delete('/books/:id', async (req, res) => {
	try {
		const book = await Book.findByIdAndDelete(req.params.id);
		if (!book) return res.status(404).json({ error: 'Book not found' });
		res.json({ message: 'Book deleted successfully' });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Borrow book
router.post('/borrow', async (req, res) => {
	try {
		const { bookId, borrowerName, borrowerEmail, dueDate } = req.body;
		
		// Check if book exists and is available
		const book = await Book.findById(bookId);
		if (!book) return res.status(404).json({ error: 'Book not found' });
		if (!book.available || book.availableCopies <= 0) {
			return res.status(400).json({ error: 'Book is not available for borrowing' });
		}
		
		// Create borrow log
		const borrowLog = new BorrowLog({
			book: bookId,
			borrowerName,
			borrowerEmail,
			dueDate: new Date(dueDate)
		});
		await borrowLog.save();
		
		// Update book availability
		book.availableCopies -= 1;
		book.available = book.availableCopies > 0;
		await book.save();
		
		// Populate book details in response
		await borrowLog.populate('book');
		res.status(201).json(borrowLog);
	} catch (err) {
		res.status(400).json({ error: err.message });
	}
});

// Return book
router.post('/return', async (req, res) => {
	try {
		const { borrowLogId } = req.body;
		
		const borrowLog = await BorrowLog.findById(borrowLogId);
		if (!borrowLog) return res.status(404).json({ error: 'Borrow record not found' });
		if (borrowLog.status === 'returned') {
			return res.status(400).json({ error: 'Book already returned' });
		}
		
		// Update borrow log
		borrowLog.status = 'returned';
		borrowLog.returnDate = new Date();
		await borrowLog.save();
		
		// Update book availability
		const book = await Book.findById(borrowLog.book);
		book.availableCopies += 1;
		book.available = book.availableCopies > 0;
		await book.save();
		
		// Populate book details in response
		await borrowLog.populate('book');
		res.json(borrowLog);
	} catch (err) {
		res.status(400).json({ error: err.message });
	}
});

// Get borrow logs
router.get('/borrows', async (req, res) => {
	try {
		await updateOverdueStatus(); // Update overdue status first
		
		const { status, borrowerEmail, page = 1, limit = 20 } = req.query;
		const query = {};

		if (status) {
			query.status = status;
		}
		if (borrowerEmail) {
			query.borrowerEmail = borrowerEmail;
		}

		const pageNum = Math.max(parseInt(page, 10) || 1, 1);
		const pageSize = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

		const [items, total] = await Promise.all([
			BorrowLog.find(query)
				.populate('book')
				.sort({ borrowDate: -1 })
				.skip((pageNum - 1) * pageSize)
				.limit(pageSize),
			BorrowLog.countDocuments(query),
		]);

		res.json({ items, total, page: pageNum, limit: pageSize });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Get overdue books
router.get('/overdue', async (req, res) => {
	try {
		await updateOverdueStatus(); // Update overdue status first
		
		const items = await BorrowLog.find({ status: 'overdue' })
			.populate('book')
			.sort({ dueDate: 1 });

		res.json({ items, total: items.length });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

module.exports = router;
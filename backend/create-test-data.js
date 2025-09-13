const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/library_manager');

// Define schemas
const BookSchema = new mongoose.Schema({
  title: String,
  author: String,
  isbn: String,
  genre: String,
  publishedYear: Number,
  description: String,
  available: Boolean,
  totalCopies: Number,
  availableCopies: Number
});

const BorrowLogSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  borrowerName: String,
  borrowerEmail: String,
  borrowDate: Date,
  dueDate: Date,
  returnDate: Date,
  status: { type: String, enum: ['borrowed', 'returned', 'overdue'] },
  fineAmount: Number
});

const Book = mongoose.model('Book', BookSchema);
const BorrowLog = mongoose.model('BorrowLog', BorrowLogSchema);

async function createTestData() {
  try {
    // Create a test book
    const book = new Book({
      title: "Test Book",
      author: "Test Author",
      isbn: "1234567890",
      genre: "Fiction",
      publishedYear: 2023,
      description: "A test book for testing",
      available: true,
      totalCopies: 2,
      availableCopies: 2
    });
    
    await book.save();
    console.log('Created test book:', book._id);
    
    // Create some borrow logs
    const borrowLogs = [
      {
        book: book._id,
        borrowerName: "John Doe",
        borrowerEmail: "john@example.com",
        borrowDate: new Date(),
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        status: "borrowed"
      },
      {
        book: book._id,
        borrowerName: "Jane Smith",
        borrowerEmail: "jane@example.com",
        borrowDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago (overdue)
        status: "overdue"
      },
      {
        book: book._id,
        borrowerName: "Bob Johnson",
        borrowerEmail: "bob@example.com",
        borrowDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), // 20 days ago
        dueDate: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000), // 13 days ago
        returnDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        status: "returned"
      }
    ];
    
    for (const log of borrowLogs) {
      const borrowLog = new BorrowLog(log);
      await borrowLog.save();
      console.log('Created borrow log:', borrowLog._id, 'Status:', log.status);
    }
    
    console.log('Test data created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error creating test data:', error);
    process.exit(1);
  }
}

createTestData();

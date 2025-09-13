import styles from "./page.module.css";
import { api } from "../lib/api";
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import BorrowButton from '../components/BorrowButton';
import ReturnButton from '../components/ReturnButton';
import SearchControls from '../components/SearchControls';
import EditBookModal from '../components/EditBookModal';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import BookTableActions from '../components/BookTableActions';

async function fetchBooks(searchParams) {
	const { q, available, genre } = searchParams ?? {};
	return api.books.list({ q, available, genre });
}

async function fetchBorrows(searchParams) {
	const { status, borrowerEmail } = searchParams ?? {};
	console.log('Fetching borrows with params:', { status, borrowerEmail });
	return api.borrow.list({ status, borrowerEmail });
}

function AvailabilityBadge({ available, copies }) {
	const cls = available 
		? `${styles.statusBadge} ${styles.statusAvailable}`
		: `${styles.statusBadge} ${styles.statusUnavailable}`;
	return <span className={cls}>{available ? `Available (${copies})` : 'Unavailable'}</span>;
}

function BorrowStatusBadge({ status }) {
	const cls =
		status === "returned"
			? `${styles.statusBadge} ${styles.statusReturned}`
			: status === "overdue"
			? `${styles.statusBadge} ${styles.statusOverdue}`
			: `${styles.statusBadge} ${styles.statusBorrowed}`;
	return <span className={cls}>{status}</span>;
}

function Tabs({ active }) {
	const makeHref = (tab) => {
		const p = new URLSearchParams();
		if (tab) p.set("tab", tab);
		return `/?${p.toString()}`;
	};
	return (
		<div className={styles.tabs}>
			<a href={makeHref("")} className={`${styles.tab} ${!active ? styles.tabActive : ""}`}>Books</a>
			<a href={makeHref("borrows")} className={`${styles.tab} ${active==="borrows" ? styles.tabActive : ""}`}>Borrows</a>
			<a href={makeHref("overdue")} className={`${styles.tab} ${active==="overdue" ? styles.tabActive : ""}`}>Overdue</a>
		</div>
	);
}

export default async function Home({ searchParams }) {
	const resolvedSearchParams = await searchParams;
	const tab = resolvedSearchParams?.tab || "";
	
	let data, borrowsData;
	if (tab === "borrows") {
		borrowsData = await fetchBorrows(resolvedSearchParams);
	} else if (tab === "overdue") {
		borrowsData = await api.borrow.overdue();
	} else {
		data = await fetchBooks(resolvedSearchParams);
	}

	const items = data?.items || borrowsData?.items || [];
	const total = data?.total || borrowsData?.total || items.length;

  return (
		<main className={`${styles.main} container`}>
			
			{/* Header Section */}
			<div className={styles.header}>
				<h1 className={styles.title}>Library Management System</h1>
				<p className={styles.subtitle}>Manage your books, track borrows, and monitor overdue items</p>
			</div>

			{/* Toolbar Section */}
			<div className={styles.toolbar}>
				<Tabs active={tab} />
				{tab !== "overdue" && <SearchControls tab={tab} />}
        </div>

			{tab === "borrows" || tab === "overdue" ? (
				<BorrowList initialItems={items} />
			) : (
				<BookList initialItems={items} />
			)}
      </main>
	);
}


function formatDate(iso) {
	try { return new Date(iso).toLocaleDateString(); } catch { return ""; }
}

function BookList({ initialItems }) {
	async function createBook(formData) {
		'use server';
		const title = formData.get('title');
		const author = formData.get('author');
		const isbn = formData.get('isbn') || '';
		const genre = formData.get('genre') || '';
		const publishedYear = formData.get('publishedYear') ? parseInt(formData.get('publishedYear')) : undefined;
		const description = formData.get('description') || '';
		const totalCopies = parseInt(formData.get('totalCopies')) || 1;
		await api.books.create({ title, author, isbn, genre, publishedYear, description, totalCopies });
		revalidatePath('/');
		redirect('/');
	}

	async function updateBook(formData) {
		'use server';
		const id = formData.get('id');
		const title = formData.get('title');
		const author = formData.get('author');
		const isbn = formData.get('isbn') || '';
		const genre = formData.get('genre') || '';
		const publishedYear = formData.get('publishedYear') ? parseInt(formData.get('publishedYear')) : undefined;
		const description = formData.get('description') || '';
		const totalCopies = parseInt(formData.get('totalCopies')) || 1;
		await api.books.update(id, { title, author, isbn, genre, publishedYear, description, totalCopies });
		revalidatePath('/');
		redirect('/');
	}

	async function deleteBook(formData) {
		'use server';
		const id = formData.get('id');
		await api.books.delete(id);
		revalidatePath('/');
		redirect('/');
	}

	async function borrowBook(data) {
		'use server';
		try {
			let bookId, borrowerName, borrowerEmail, dueDate;
			
			// Handle both formData and regular object
			if (data && typeof data.get === 'function') {
				// It's formData from a form submission
				bookId = data.get('bookId');
				borrowerName = data.get('borrowerName');
				borrowerEmail = data.get('borrowerEmail');
				dueDate = data.get('dueDate');
			} else {
				// It's a regular object from BorrowButton
				bookId = data.bookId;
				borrowerName = data.borrowerName;
				borrowerEmail = data.borrowerEmail;
				dueDate = data.dueDate;
			}
			
			// Validate required fields
			if (!bookId || !borrowerName || !borrowerEmail || !dueDate) {
				throw new Error('Missing required fields for borrowing');
			}
			
			await api.borrow.create({ bookId, borrowerName, borrowerEmail, dueDate });
			revalidatePath('/');
			redirect('/');
		} catch (error) {
			console.error('Error in borrowBook:', error);
			throw error;
		}
	}

	if (!initialItems.length) {
		return (
			<section className={styles.listSection}>
				<div className={styles.listHeader}>
					<h2>Books</h2>
					<div className={styles.count}>0 books</div>
				</div>
				<div className={styles.empty}>
					<div className={styles.emptyIcon}>📖</div>
					<h3 className={styles.emptyTitle}>No books in library</h3>
					<p className={styles.emptyDescription}>Add your first book to get started with managing your library collection.</p>
				</div>
				<AddBookForm />
			</section>
		);
	}

	return (
		<section className={styles.listSection}>
			<div className={styles.listHeader}>
				<h2>Books</h2>
				<div className={styles.count}>{initialItems.length} books</div>
			</div>
			{/* Table View */}
			<div className={styles.tableContainer}>
				<table className={styles.table}>
					<thead>
						<tr>
							<th>📚 Title</th>
							<th>✍️ Author</th>
							<th>🏷️ Genre</th>
							<th>📅 Year</th>
							<th>📖 ISBN</th>
							<th>📊 Availability</th>
							<th>📝 Description</th>
							<th>⚙️ Actions</th>
						</tr>
					</thead>
					<tbody>
						{initialItems.map((book) => (
							<tr key={book._id} className={styles.tableRow}>
								<td className={styles.tableCell}>
									<div className={styles.bookTitle}>
										<strong>{book.title}</strong>
									</div>
								</td>
								<td className={styles.tableCell}>
									{book.author}
								</td>
								<td className={styles.tableCell}>
									<span className={styles.genreTag}>{book.genre}</span>
								</td>
								<td className={styles.tableCell}>
									{book.publishedYear}
								</td>
								<td className={styles.tableCell}>
									<code className={styles.isbnCode}>{book.isbn}</code>
								</td>
								<td className={styles.tableCell}>
									<AvailabilityBadge available={book.available} copies={book.availableCopies} />
								</td>
								<td className={styles.tableCell}>
									<div className={styles.descriptionCell}>
										{book.description}
									</div>
								</td>
								<td className={styles.tableCell}>
									<BookTableActions 
										book={book}
										onBorrow={borrowBook}
										onUpdate={updateBookAction}
										onDelete={deleteBookAction}
									/>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			<AddBookForm />

			{/* Card View (Hidden by default, can be toggled) */}
			<div className={styles.list} style={{ display: 'none' }}>
				{initialItems.map((book) => (
					<div key={book._id} className={`${styles.item} ${styles.fadeIn}`}>
						<div className={styles.itemHeader}>
							<div>
								<h3 className={styles.itemTitle}>{book.title}</h3>
								<p className={styles.itemAuthor}>by {book.author}</p>
							</div>
							<AvailabilityBadge available={book.available} copies={book.availableCopies} />
						</div>
						<div className={styles.itemMeta}>
							<div className={styles.itemMetaItem}>
								<span>📖</span>
								<span><strong>ISBN:</strong> {book.isbn}</span>
							</div>
							<div className={styles.itemMetaItem}>
								<span>🏷️</span>
								<span><strong>Genre:</strong> {book.genre}</span>
							</div>
							<div className={styles.itemMetaItem}>
								<span>📅</span>
								<span><strong>Year:</strong> {book.publishedYear}</span>
							</div>
						</div>
						<p className={styles.itemDescription}>{book.description}</p>
						<form action={updateBook} className={styles.itemForm}>
							<input type="hidden" name="id" defaultValue={book._id || ''} />
							<div className={styles.formGrid}>
								<div className={styles.formGroup}>
									<label className={styles.formLabel}>Title</label>
									<input name="title" defaultValue={book.title || ''} placeholder="Book title" required className={styles.formInput} />
								</div>
								<div className={styles.formGroup}>
									<label className={styles.formLabel}>Author</label>
									<input name="author" defaultValue={book.author || ''} placeholder="Author name" required className={styles.formInput} />
								</div>
								<div className={styles.formGroup}>
									<label className={styles.formLabel}>ISBN</label>
									<input name="isbn" defaultValue={book.isbn || ''} placeholder="ISBN number" className={styles.formInput} />
								</div>
								<div className={styles.formGroup}>
									<label className={styles.formLabel}>Genre</label>
									<input name="genre" defaultValue={book.genre || ''} placeholder="Book genre" className={styles.formInput} />
								</div>
								<div className={styles.formGroup}>
									<label className={styles.formLabel}>Published Year</label>
									<input name="publishedYear" type="number" defaultValue={book.publishedYear || ''} placeholder="Year" className={styles.formInput} />
								</div>
								<div className={styles.formGroup}>
									<label className={styles.formLabel}>Total Copies</label>
									<input name="totalCopies" type="number" defaultValue={book.totalCopies || 1} placeholder="Copies" min="1" className={styles.formInput} />
								</div>
							</div>
							<div className={styles.formGroup}>
								<label className={styles.formLabel}>Description</label>
								<input name="description" defaultValue={book.description || ''} placeholder="Book description" className={styles.formInput} />
							</div>
							<button type="submit" className={`${styles.btn} ${styles.btnSecondary}`}>✏️ Update Book</button>
						</form>
						<div className={styles.itemActions}>
							<BorrowButton 
								book={book}
								onBorrow={borrowBook}
							/>
							<form action={deleteBook}>
								<input type="hidden" name="id" defaultValue={book._id || ''} />
								<button type="submit" className={`${styles.btn} ${styles.btnDanger}`}>🗑️ Delete</button>
							</form>
						</div>
					</div>
				))}
			</div>
		</section>
	);
}

// Server actions for client components
async function updateBookAction(bookId, data) {
	'use server';
	try {
		// Handle both FormData and plain objects
		let updateData;
		if (data && typeof data.get === 'function') {
			// Handle FormData
			updateData = {
				title: data.get('title'),
				author: data.get('author'),
				isbn: data.get('isbn') || '',
				genre: data.get('genre') || '',
				publishedYear: data.get('publishedYear') ? parseInt(data.get('publishedYear')) : undefined,
				description: data.get('description') || '',
				totalCopies: parseInt(data.get('totalCopies')) || 1
			};
		} else {
			// Handle plain object
			updateData = {
				title: data.title,
				author: data.author,
				isbn: data.isbn || '',
				genre: data.genre || '',
				publishedYear: data.publishedYear ? parseInt(data.publishedYear) : undefined,
				description: data.description || '',
				totalCopies: parseInt(data.totalCopies) || 1
			};
		}
		
		await api.books.update(bookId, updateData);
		revalidatePath('/');
		redirect('/');
	} catch (error) {
		console.error('Error updating book:', error);
		throw error;
	}
}

async function deleteBookAction(bookId) {
	'use server';
	try {
		await api.books.delete(bookId);
		revalidatePath('/');
		redirect('/');
	} catch (error) {
		console.error('Error deleting book:', error);
		throw error;
	}
}

function AddBookForm() {
	async function createBook(formData) {
		'use server';
		const title = formData.get('title');
		const author = formData.get('author');
		const isbn = formData.get('isbn') || '';
		const genre = formData.get('genre') || '';
		const publishedYear = formData.get('publishedYear') ? parseInt(formData.get('publishedYear')) : undefined;
		const description = formData.get('description') || '';
		const totalCopies = parseInt(formData.get('totalCopies')) || 1;
		await api.books.create({ title, author, isbn, genre, publishedYear, description, totalCopies });
		revalidatePath('/');
		redirect('/');
	}

	return (
		<div className={styles.form}>
			<h2 className={styles.formTitle}> Add New Book</h2>
			<form action={createBook} className={styles.createForm}>
				<div className={styles.formGrid}>
					<div className={styles.formGroup}>
						<label className={styles.formLabel}>Title *</label>
						<input name="title" placeholder="Enter book title" required className={styles.formInput} />
					</div>
					<div className={styles.formGroup}>
						<label className={styles.formLabel}>Author *</label>
						<input name="author" placeholder="Enter author name" required className={styles.formInput} />
					</div>
					<div className={styles.formGroup}>
						<label className={styles.formLabel}>ISBN</label>
						<input name="isbn" placeholder="Enter ISBN number" className={styles.formInput} />
					</div>
					<div className={styles.formGroup}>
						<label className={styles.formLabel}>Genre</label>
						<input name="genre" placeholder="Enter book genre" className={styles.formInput} />
					</div>
					<div className={styles.formGroup}>
						<label className={styles.formLabel}>Published Year</label>
						<input name="publishedYear" type="number" placeholder="Enter publication year" className={styles.formInput} />
					</div>
					<div className={styles.formGroup}>
						<label className={styles.formLabel}>Total Copies</label>
						<input name="totalCopies" type="number" placeholder="Number of copies" min="1" defaultValue="1" className={styles.formInput} />
					</div>
				</div>
				<div className={styles.formGroup}>
					<label className={styles.formLabel}>Description</label>
					<input name="description" placeholder="Enter book description" className={styles.formInput} />
				</div>
				<button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>📚 Add Book</button>
			</form>
    </div>
  );
}


function BorrowList({ initialItems }) {
	async function returnBook(borrowLogId) {
		'use server';
		await api.borrow.return(borrowLogId);
		revalidatePath('/');
		redirect('/');
	}

	if (!initialItems.length) {
		return (
			<section className={styles.listSection}>
				<div className={styles.listHeader}>
					<h2>Borrow Records</h2>
					<div className={styles.count}>0 records</div>
				</div>
				<div className={styles.empty}>
					<div className={styles.emptyIcon}>📚</div>
					<h3 className={styles.emptyTitle}>No borrow records found</h3>
					<p className={styles.emptyDescription}>When books are borrowed, they will appear here for tracking and management.</p>
				</div>
			</section>
		);
	}

	return (
		<section className={styles.listSection}>
			<div className={styles.listHeader}>
				<h2>📋 Borrow Records</h2>
				<div className={styles.count}>{initialItems.length} records</div>
			</div>
			
			{/* Table View */}
			<div className={styles.tableContainer}>
				<table className={styles.table}>
					<thead>
						<tr>
							<th>📚 Book</th>
							<th>✍️ Author</th>
							<th>👤 Borrower</th>
							<th>📧 Email</th>
							<th>📅 Borrowed</th>
							<th>⏰ Due Date</th>
							<th>✅ Returned</th>
							<th>📊 Status</th>
							<th>⚙️ Actions</th>
						</tr>
					</thead>
					<tbody>
						{initialItems.map((log) => (
							<tr key={log._id} className={styles.tableRow}>
								<td className={styles.tableCell}>
									<div className={styles.bookTitle}>
										<strong>{log.book?.title}</strong>
									</div>
								</td>
								<td className={styles.tableCell}>
									{log.book?.author}
								</td>
								<td className={styles.tableCell}>
									{log.borrowerName}
								</td>
								<td className={styles.tableCell}>
									<code className={styles.isbnCode}>{log.borrowerEmail}</code>
								</td>
								<td className={styles.tableCell}>
									{formatDate(log.borrowDate)}
								</td>
								<td className={styles.tableCell}>
									{formatDate(log.dueDate)}
								</td>
								<td className={styles.tableCell}>
									{log.returnDate ? formatDate(log.returnDate) : '-'}
								</td>
								<td className={styles.tableCell}>
									<BorrowStatusBadge status={log.status} />
								</td>
								<td className={styles.tableCell}>
									<div className={styles.actionButtons}>
										{log.status !== 'returned' && (
											<ReturnButton 
												borrowLog={log}
												onReturn={returnBook}
											/>
										)}
									</div>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* Card View (Hidden by default) */}
			<div className={styles.list} style={{ display: 'none' }}>
				{initialItems.map((log) => (
					<div key={log._id} className={`${styles.item} ${styles.fadeIn}`}>
						<div className={styles.itemHeader}>
							<div>
								<h3 className={styles.itemTitle}>{log.book?.title}</h3>
								<p className={styles.itemAuthor}>by {log.book?.author}</p>
							</div>
							<BorrowStatusBadge status={log.status} />
						</div>
						<div className={styles.itemMeta}>
							<div className={styles.itemMetaItem}>
								<span>👤</span>
								<span><strong>Borrower:</strong> {log.borrowerName}</span>
							</div>
							<div className={styles.itemMetaItem}>
								<span>📧</span>
								<span><strong>Email:</strong> {log.borrowerEmail}</span>
							</div>
							<div className={styles.itemMetaItem}>
								<span>📅</span>
								<span><strong>Borrowed:</strong> {formatDate(log.borrowDate)}</span>
							</div>
							<div className={styles.itemMetaItem}>
								<span>⏰</span>
								<span><strong>Due:</strong> {formatDate(log.dueDate)}</span>
							</div>
							{log.returnDate && (
								<div className={styles.itemMetaItem}>
									<span>✅</span>
									<span><strong>Returned:</strong> {formatDate(log.returnDate)}</span>
								</div>
							)}
						</div>
						<div className={styles.itemActions}>
							{log.status !== 'returned' && (
								<ReturnButton 
									borrowLog={log}
									onReturn={returnBook}
								/>
							)}
						</div>
					</div>
				))}
			</div>
		</section>
	);
}
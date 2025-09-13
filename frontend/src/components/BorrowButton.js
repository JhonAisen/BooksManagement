'use client';

import { useState } from 'react';
import Modal from './Modal';

export default function BorrowButton({ book, onBorrow }) {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [showSuccess, setShowSuccess] = useState(false);
	const [isFadingOut, setIsFadingOut] = useState(false);
	const [formData, setFormData] = useState({
		borrowerName: '',
		borrowerEmail: '',
		dueDate: ''
	});

	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsLoading(true);
		
		try {
			// Call the server action
			await onBorrow({
				bookId: book._id,
				borrowerName: formData.borrowerName,
				borrowerEmail: formData.borrowerEmail,
				dueDate: formData.dueDate
			});
			
			// If we reach here without error, show success message
			setIsLoading(false);
			setShowSuccess(true);
			setIsModalOpen(false);
			setFormData({ borrowerName: '', borrowerEmail: '', dueDate: '' });
			
			// Start fade out after 2.5 seconds, then hide after 3 seconds
			setTimeout(() => {
				setIsFadingOut(true);
				setTimeout(() => {
					setShowSuccess(false);
					setIsFadingOut(false);
				}, 500);
			}, 2500);
			
		} catch (error) {
			console.error('Error borrowing book:', error);
			setIsLoading(false);
			
			// Check if it's a redirect error (which means success)
			if (error.message?.includes('NEXT_REDIRECT')) {
				// This is actually success - show success message
				setShowSuccess(true);
				setIsModalOpen(false);
				setFormData({ borrowerName: '', borrowerEmail: '', dueDate: '' });
				
				// Start fade out after 2.5 seconds, then hide after 3 seconds
				setTimeout(() => {
					setIsFadingOut(true);
					setTimeout(() => {
						setShowSuccess(false);
						setIsFadingOut(false);
					}, 500);
				}, 2500);
			} else {
				// Real error
				alert('Error borrowing book. Please try again.');
			}
		}
	};

	const handleInputChange = (e) => {
		setFormData({
			...formData,
			[e.target.name]: e.target.value
		});
	};

	if (!book?.available || book?.availableCopies <= 0) {
		return (
			<>
				<button
					onClick={() => setIsModalOpen(true)}
					style={{
						padding: '6px 12px',
						backgroundColor: '#6c757d',
						color: 'white',
						border: 'none',
						borderRadius: '4px',
						cursor: 'not-allowed',
						fontSize: '12px',
						opacity: 0.6
					}}
					disabled
				>
					Unavailable
				</button>
				<Modal
					isOpen={isModalOpen}
					onClose={() => setIsModalOpen(false)}
					title="Book Unavailable"
					type="warning"
				>
					<p>This book is currently unavailable for borrowing.</p>
					<p><strong>Available copies:</strong> {book?.availableCopies || 0} / {book?.totalCopies || 0}</p>
					<p>Please check back later or try another book.</p>
				</Modal>
			</>
		);
	}

	return (
		<>
			<button
				onClick={() => setIsModalOpen(true)}
				style={{
					padding: '6px 12px',
					backgroundColor: '#007bff',
					color: 'white',
					border: 'none',
					borderRadius: '4px',
					cursor: 'pointer',
					fontSize: '12px'
				}}
			>
				Borrow
			</button>
			<Modal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				title="Borrow Book"
			>
				<form onSubmit={handleSubmit}>
					<div style={{ marginBottom: '16px' }}>
						<label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
							Borrower Name:
						</label>
						<input
							type="text"
							name="borrowerName"
							value={formData.borrowerName}
							onChange={handleInputChange}
							required
							style={{
								width: '100%',
								padding: '8px',
								border: '1px solid #ccc',
								borderRadius: '4px',
								fontSize: '14px'
							}}
						/>
					</div>
					<div style={{ marginBottom: '16px' }}>
						<label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
							Borrower Email:
						</label>
						<input
							type="email"
							name="borrowerEmail"
							value={formData.borrowerEmail}
							onChange={handleInputChange}
							required
							style={{
								width: '100%',
								padding: '8px',
								border: '1px solid #ccc',
								borderRadius: '4px',
								fontSize: '14px'
							}}
						/>
					</div>
					<div style={{ marginBottom: '16px' }}>
						<label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
							Due Date:
						</label>
						<input
							type="date"
							name="dueDate"
							value={formData.dueDate}
							onChange={handleInputChange}
							required
							style={{
								width: '100%',
								padding: '8px',
								border: '1px solid #ccc',
								borderRadius: '4px',
								fontSize: '14px'
							}}
						/>
					</div>
					<div style={{
						display: 'flex',
						justifyContent: 'flex-end',
						gap: '12px'
					}}>
						<button
							type="button"
							onClick={() => setIsModalOpen(false)}
							style={{
								padding: '8px 16px',
								border: '1px solid #ccc',
								borderRadius: '4px',
								backgroundColor: 'white',
								cursor: 'pointer'
							}}
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={isLoading}
							style={{
								padding: '8px 16px',
								backgroundColor: isLoading ? '#6c757d' : '#007bff',
								color: 'white',
								border: 'none',
								borderRadius: '4px',
								cursor: isLoading ? 'not-allowed' : 'pointer',
								opacity: isLoading ? 0.7 : 1
							}}
						>
							{isLoading ? 'Borrowing...' : 'Borrow Book'}
						</button>
					</div>
				</form>
			</Modal>
			
			{/* Success Message */}
			{showSuccess && (
				<div style={{
					position: 'fixed',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					backgroundColor: '#28a745',
					color: 'white',
					padding: '20px 30px',
					borderRadius: '12px',
					boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
					zIndex: 10000,
					display: 'flex',
					alignItems: 'center',
					gap: '12px',
					fontWeight: '600',
					fontSize: '16px',
					animation: isFadingOut ? 'fadeOut 0.5s ease-out' : 'fadeIn 0.3s ease-out',
					border: '2px solid #20c997',
					minWidth: '300px',
					textAlign: 'center'
				}}>
					<span style={{ fontSize: '24px' }}>✅</span>
					<span>Book borrowed successfully!</span>
				</div>
			)}
		</>
	);
}

'use client';

import { useState } from 'react';
import Modal from './Modal';

export default function DeleteConfirmationModal({ book, isOpen, onClose, onDelete }) {
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');

	const handleDelete = async () => {
		setIsLoading(true);
		setError('');

		try {
			await onDelete(book._id);
			onClose();
		} catch (err) {
			// Handle Next.js redirect errors as success
			if (err.message && err.message.includes('NEXT_REDIRECT')) {
				// This is actually a successful redirect, not an error
				onClose();
				return;
			}
			setError(err.message || 'Failed to delete book');
		} finally {
			setIsLoading(false);
		}
	};

	const handleClose = () => {
		if (!isLoading) {
			onClose();
		}
	};

	return (
		<Modal isOpen={isOpen} onClose={handleClose}>
			<div style={{ padding: '20px', maxWidth: '500px', width: '100%' }}>
				<h2 style={{ marginBottom: '20px', color: '#dc3545' }}>🗑️ Delete Book</h2>
				
				<div style={{ marginBottom: '20px' }}>
					<p style={{ marginBottom: '10px', fontSize: '16px' }}>
						Are you sure you want to delete this book?
					</p>
					<div style={{
						background: '#f8f9fa',
						padding: '15px',
						borderRadius: '4px',
						border: '1px solid #dee2e6'
					}}>
						<h3 style={{ margin: '0 0 5px 0', color: '#333' }}>{book?.title}</h3>
						<p style={{ margin: '0 0 5px 0', color: '#666' }}>by {book?.author}</p>
						{book?.isbn && (
							<p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
								ISBN: {book.isbn}
							</p>
						)}
					</div>
				</div>

				{error && (
					<div style={{
						background: '#fee',
						color: '#c33',
						padding: '10px',
						borderRadius: '4px',
						marginBottom: '15px',
						border: '1px solid #fcc'
					}}>
						{error}
					</div>
				)}

				<div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
					<button
						type="button"
						onClick={handleClose}
						disabled={isLoading}
						style={{
							padding: '10px 20px',
							border: '1px solid #ddd',
							borderRadius: '4px',
							background: '#f5f5f5',
							color: '#333',
							cursor: isLoading ? 'not-allowed' : 'pointer',
							fontSize: '14px'
						}}
					>
						Cancel
					</button>
					<button
						type="button"
						onClick={handleDelete}
						disabled={isLoading}
						style={{
							padding: '10px 20px',
							border: 'none',
							borderRadius: '4px',
							background: isLoading ? '#ccc' : '#dc3545',
							color: 'white',
							cursor: isLoading ? 'not-allowed' : 'pointer',
							fontSize: '14px'
						}}
					>
						{isLoading ? 'Deleting...' : '🗑️ Delete Book'}
					</button>
				</div>
			</div>
		</Modal>
	);
}

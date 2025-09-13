'use client';

import { useState } from 'react';
import Modal from './Modal';

export default function EditBookModal({ book, isOpen, onClose, onUpdate }) {
	const [formData, setFormData] = useState({
		title: book?.title || '',
		author: book?.author || '',
		isbn: book?.isbn || '',
		genre: book?.genre || '',
		publishedYear: book?.publishedYear || '',
		description: book?.description || '',
		totalCopies: book?.totalCopies || 1
	});
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');

	const handleInputChange = (e) => {
		const { name, value } = e.target;
		setFormData(prev => ({
			...prev,
			[name]: value
		}));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsLoading(true);
		setError('');

		try {
			await onUpdate(book._id, formData);
			onClose();
		} catch (err) {
			// Handle Next.js redirect errors as success
			if (err.message && err.message.includes('NEXT_REDIRECT')) {
				// This is actually a successful redirect, not an error
				onClose();
				return;
			}
			setError(err.message || 'Failed to update book');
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
			<div style={{ padding: '20px', maxWidth: '600px', width: '100%' }}>
				<h2 style={{ marginBottom: '20px', color: '#333' }}>✏️ Edit Book</h2>
				
				<form onSubmit={handleSubmit}>
					<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
						<div>
							<label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>
								Title *
							</label>
							<input
								type="text"
								name="title"
								value={formData.title}
								onChange={handleInputChange}
								required
								style={{
									width: '100%',
									padding: '8px 12px',
									border: '1px solid #ddd',
									borderRadius: '4px',
									fontSize: '14px'
								}}
								placeholder="Enter book title"
							/>
						</div>
						
						<div>
							<label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>
								Author *
							</label>
							<input
								type="text"
								name="author"
								value={formData.author}
								onChange={handleInputChange}
								required
								style={{
									width: '100%',
									padding: '8px 12px',
									border: '1px solid #ddd',
									borderRadius: '4px',
									fontSize: '14px'
								}}
								placeholder="Enter author name"
							/>
						</div>
						
						<div>
							<label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>
								ISBN
							</label>
							<input
								type="text"
								name="isbn"
								value={formData.isbn}
								onChange={handleInputChange}
								style={{
									width: '100%',
									padding: '8px 12px',
									border: '1px solid #ddd',
									borderRadius: '4px',
									fontSize: '14px'
								}}
								placeholder="Enter ISBN number"
							/>
						</div>
						
						<div>
							<label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>
								Genre
							</label>
							<input
								type="text"
								name="genre"
								value={formData.genre}
								onChange={handleInputChange}
								style={{
									width: '100%',
									padding: '8px 12px',
									border: '1px solid #ddd',
									borderRadius: '4px',
									fontSize: '14px'
								}}
								placeholder="Enter book genre"
							/>
						</div>
						
						<div>
							<label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>
								Published Year
							</label>
							<input
								type="number"
								name="publishedYear"
								value={formData.publishedYear}
								onChange={handleInputChange}
								style={{
									width: '100%',
									padding: '8px 12px',
									border: '1px solid #ddd',
									borderRadius: '4px',
									fontSize: '14px'
								}}
								placeholder="Enter publication year"
							/>
						</div>
						
						<div>
							<label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>
								Total Copies
							</label>
							<input
								type="number"
								name="totalCopies"
								value={formData.totalCopies}
								onChange={handleInputChange}
								min="1"
								required
								style={{
									width: '100%',
									padding: '8px 12px',
									border: '1px solid #ddd',
									borderRadius: '4px',
									fontSize: '14px'
								}}
								placeholder="Number of copies"
							/>
						</div>
					</div>
					
					<div style={{ marginBottom: '20px' }}>
						<label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>
							Description
						</label>
						<textarea
							name="description"
							value={formData.description}
							onChange={handleInputChange}
							rows="3"
							style={{
								width: '100%',
								padding: '8px 12px',
								border: '1px solid #ddd',
								borderRadius: '4px',
								fontSize: '14px',
								resize: 'vertical'
							}}
							placeholder="Enter book description"
						/>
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
							type="submit"
							disabled={isLoading}
							style={{
								padding: '10px 20px',
								border: 'none',
								borderRadius: '4px',
								background: isLoading ? '#ccc' : '#007bff',
								color: 'white',
								cursor: isLoading ? 'not-allowed' : 'pointer',
								fontSize: '14px'
							}}
						>
							{isLoading ? 'Updating...' : '✏️ Update Book'}
						</button>
					</div>
				</form>
			</div>
		</Modal>
	);
}

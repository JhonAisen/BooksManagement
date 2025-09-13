'use client';

import { useState } from 'react';
import BorrowButton from './BorrowButton';
import EditBookModal from './EditBookModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';

export default function BookTableActions({ book, onBorrow, onUpdate, onDelete }) {
	const [showEditModal, setShowEditModal] = useState(false);
	const [showDeleteModal, setShowDeleteModal] = useState(false);

	const handleUpdate = async (bookId, formData) => {
		await onUpdate(bookId, formData);
		setShowEditModal(false);
	};

	const handleDelete = async (bookId) => {
		await onDelete(bookId);
		setShowDeleteModal(false);
	};

	return (
		<>
			<div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
				<BorrowButton 
					book={book}
					onBorrow={onBorrow}
				/>
				<button
					onClick={() => setShowEditModal(true)}
					style={{
						padding: '6px 10px',
						border: 'none',
						borderRadius: '4px',
						background: '#6c757d',
						color: 'white',
						cursor: 'pointer',
						fontSize: '12px',
						display: 'flex',
						alignItems: 'center',
						gap: '4px'
					}}
					title="Edit book"
				>
					✏️
				</button>
				<button
					onClick={() => setShowDeleteModal(true)}
					style={{
						padding: '6px 10px',
						border: 'none',
						borderRadius: '4px',
						background: '#dc3545',
						color: 'white',
						cursor: 'pointer',
						fontSize: '12px',
						display: 'flex',
						alignItems: 'center',
						gap: '4px'
					}}
					title="Delete book"
				>
					🗑️
				</button>
			</div>

			<EditBookModal
				book={book}
				isOpen={showEditModal}
				onClose={() => setShowEditModal(false)}
				onUpdate={handleUpdate}
			/>

			<DeleteConfirmationModal
				book={book}
				isOpen={showDeleteModal}
				onClose={() => setShowDeleteModal(false)}
				onDelete={handleDelete}
			/>
		</>
	);
}

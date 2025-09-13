'use client';

import { useState } from 'react';
import styles from '../app/page.module.css';

export default function ReturnButton({ borrowLog, onReturn }) {
	const [isLoading, setIsLoading] = useState(false);
	const [showSuccess, setShowSuccess] = useState(false);
	const [isFadingOut, setIsFadingOut] = useState(false);

	const handleReturn = async () => {
		setIsLoading(true);
		
		try {
			// Call the server action
			await onReturn(borrowLog._id);
			
			// If we reach here without error, show success message
			setIsLoading(false);
			setShowSuccess(true);
			
			// Start fade out after 2.5 seconds, then hide after 3 seconds
			setTimeout(() => {
				setIsFadingOut(true);
				setTimeout(() => {
					setShowSuccess(false);
					setIsFadingOut(false);
				}, 500);
			}, 2500);
			
		} catch (error) {
			console.error('Error returning book:', error);
			setIsLoading(false);
			
			// Check if it's a redirect error (which means success)
			if (error.message?.includes('NEXT_REDIRECT')) {
				// This is actually success - show success message
				setShowSuccess(true);
				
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
				alert('Error returning book. Please try again.');
			}
		}
	};

	return (
		<>
			<button
				onClick={handleReturn}
				disabled={isLoading}
				className={`${styles.btn} ${styles.btnSuccess} ${styles.btnSmall}`}
				style={{
					opacity: isLoading ? 0.7 : 1,
					cursor: isLoading ? 'not-allowed' : 'pointer'
				}}
			>
				{isLoading ? 'Returning...' : '📚 Return'}
			</button>
			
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
					<span>Book returned successfully!</span>
				</div>
			)}
		</>
	);
}

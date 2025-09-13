'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from '../app/page.module.css';

export default function SearchControls({ tab }) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const [formData, setFormData] = useState({
		borrowerEmail: '',
		status: '',
		q: '',
		available: '',
		genre: ''
	});

	useEffect(() => {
		// Initialize form data from URL parameters
		setFormData({
			borrowerEmail: searchParams.get('borrowerEmail') || '',
			status: searchParams.get('status') || '',
			q: searchParams.get('q') || '',
			available: searchParams.get('available') || '',
			genre: searchParams.get('genre') || ''
		});
	}, [searchParams]);

	const handleInputChange = (e) => {
		const { name, value } = e.target;
		setFormData(prev => ({
			...prev,
			[name]: value
		}));
	};

	const handleSubmit = (e) => {
		e.preventDefault();
		
		// Build URL with current tab and form data
		const params = new URLSearchParams();
		params.set('tab', tab);
		
		// Add relevant parameters based on tab
		if (tab === 'borrows' || tab === 'overdue') {
			if (formData.borrowerEmail) params.set('borrowerEmail', formData.borrowerEmail);
			if (formData.status) params.set('status', formData.status);
		} else {
			if (formData.q) params.set('q', formData.q);
			if (formData.available) params.set('available', formData.available);
			if (formData.genre) params.set('genre', formData.genre);
		}
		
		// Navigate to the new URL
		router.push(`/?${params.toString()}`);
	};

	const handleClear = () => {
		// Clear all parameters except tab
		router.push(`/?tab=${tab}`);
	};

	if (tab === "borrows" || tab === "overdue") {
		return (
			<form onSubmit={handleSubmit} className={styles.controls}>
				<input 
					name="borrowerEmail" 
					placeholder="Search by email" 
					value={formData.borrowerEmail}
					onChange={handleInputChange}
				/>
				<select 
					name="status" 
					value={formData.status}
					onChange={handleInputChange}
				>
					<option value="">All statuses</option>
					<option value="borrowed">Borrowed</option>
					<option value="returned">Returned</option>
					<option value="overdue">Overdue</option>
				</select>
				<button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>Search</button>
				<button type="button" onClick={handleClear} className={`${styles.btn} ${styles.btnSecondary}`}>Clear</button>
			</form>
		);
	}

	return (
		<form onSubmit={handleSubmit} className={styles.controls}>
			<input 
				name="q" 
				placeholder="Search books" 
				value={formData.q}
				onChange={handleInputChange}
			/>
			<select 
				name="available" 
				value={formData.available}
				onChange={handleInputChange}
			>
				<option value="">All books</option>
				<option value="true">Available only</option>
				<option value="false">Unavailable only</option>
			</select>
			<input 
				name="genre" 
				placeholder="Genre filter" 
				value={formData.genre}
				onChange={handleInputChange}
			/>
			<button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>Search</button>
			<button type="button" onClick={handleClear} className={`${styles.btn} ${styles.btnSecondary}`}>Clear</button>
		</form>
	);
}

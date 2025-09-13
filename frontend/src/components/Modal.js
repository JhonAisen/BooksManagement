'use client';

import { useEffect } from 'react';

export default function Modal({ isOpen, onClose, title, children, type = 'info' }) {
	useEffect(() => {
		const handleEscape = (e) => {
			if (e.key === 'Escape') {
				onClose();
			}
		};

		if (isOpen) {
			document.addEventListener('keydown', handleEscape);
			document.body.style.overflow = 'hidden';
		}

		return () => {
			document.removeEventListener('keydown', handleEscape);
			document.body.style.overflow = 'unset';
		};
	}, [isOpen, onClose]);

	if (!isOpen) return null;

	const getTypeStyles = () => {
		switch (type) {
			case 'error':
				return {
					icon: '❌',
					titleColor: '#dc3545',
					borderColor: '#dc3545'
				};
			case 'warning':
				return {
					icon: '⚠️',
					titleColor: '#ffc107',
					borderColor: '#ffc107'
				};
			default:
				return {
					icon: 'ℹ️',
					titleColor: '#007bff',
					borderColor: '#007bff'
				};
		}
	};

	const typeStyles = getTypeStyles();

	return (
		<div
			style={{
				position: 'fixed',
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				backgroundColor: 'rgba(0, 0, 0, 0.5)',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				zIndex: 1000,
				padding: '20px'
			}}
			onClick={onClose}
		>
			<div
				style={{
					backgroundColor: 'white',
					borderRadius: '8px',
					padding: '24px',
					maxWidth: '500px',
					width: '100%',
					maxHeight: '80vh',
					overflow: 'auto',
					border: `2px solid ${typeStyles.borderColor}`,
					boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
				}}
				onClick={(e) => e.stopPropagation()}
			>
				<div style={{
					display: 'flex',
					alignItems: 'center',
					marginBottom: '16px',
					gap: '12px'
				}}>
					<span style={{ fontSize: '24px' }}>{typeStyles.icon}</span>
					<h2 style={{
						margin: 0,
						color: typeStyles.titleColor,
						fontSize: '20px',
						fontWeight: '600'
					}}>
						{title}
					</h2>
				</div>
				<div style={{ marginBottom: '20px' }}>
					{children}
				</div>
				<div style={{
					display: 'flex',
					justifyContent: 'flex-end',
					gap: '12px'
				}}>
					<button
						onClick={onClose}
						style={{
							padding: '8px 16px',
							border: '1px solid #ccc',
							borderRadius: '4px',
							backgroundColor: 'white',
							cursor: 'pointer',
							fontSize: '14px'
						}}
					>
						Close
					</button>
				</div>
			</div>
		</div>
	);
}

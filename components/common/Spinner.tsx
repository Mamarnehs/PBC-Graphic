
import React from 'react';

interface SpinnerProps {
    size?: 'sm' | 'md' | 'lg';
}

const Spinner: React.FC<SpinnerProps> = ({ size = 'md' }) => {
    const sizeClasses = {
        sm: 'w-6 h-6',
        md: 'w-8 h-8',
        lg: 'w-12 h-12',
    };

    return (
        <div className={`animate-spin rounded-full border-4 border-t-4 border-gray-600 border-t-green-500 ${sizeClasses[size]}`} role="status">
            <span className="sr-only">...جاري التحميل</span>
        </div>
    );
};

export default Spinner;

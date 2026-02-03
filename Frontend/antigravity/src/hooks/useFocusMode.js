import { useState } from 'react';

export function useFocusMode() {
    const [activeItem, setActiveItem] = useState(null);

    const openItem = (item) => {
        // Prevent body scrolling when modal is open
        document.body.style.overflow = 'hidden';
        setActiveItem(item);
    };

    const closeItem = () => {
        // Restore scrolling
        document.body.style.overflow = 'auto';
        setActiveItem(null);
    };

    return { activeItem, openItem, closeItem };
}

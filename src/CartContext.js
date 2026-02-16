import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext({
    cart: [],
    addToCart: () => { },
    removeFromCart: () => { },
    clearCart: () => { },
    setCart: () => { }
});

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState([]);

    const addToCart = (pet, quantity = 1) => {
        setCart(prevCart => {
            const existing = prevCart.find(item => item.id === pet.id);
            if (existing) {
                return prevCart.map(item =>
                    item.id === pet.id ? { ...item, quantity: item.quantity + quantity } : item
                );
            }
            return [...prevCart, { ...pet, quantity }];
        });
        // Optional: Toast here if needed, or let component handle it
    };

    const removeFromCart = (petId) => {
        setCart(prevCart => prevCart.filter(item => item.id !== petId));
    };

    const clearCart = () => {
        setCart([]);
    };

    return (
        <CartContext.Provider value={{ cart, setCart, addToCart, removeFromCart, clearCart }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
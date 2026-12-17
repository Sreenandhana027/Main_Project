import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState(() => {
        try {
            const storedCart = localStorage.getItem("cart");
            return storedCart ? JSON.parse(storedCart) : [];
        } catch {
            return [];
        }
    });

    const cartRef = useRef(cart);
    cartRef.current = cart;

    useEffect(() => {
        localStorage.setItem("cart", JSON.stringify(cart));
    }, [cart]);

    const addToCart = useCallback((product) => {
        const exists = cartRef.current.some((item) => item._id === product._id);

        setCart((prev) => {
            const already = prev.some((item) => item._id === product._id);
            if (already) {
                return prev.map((item) =>
                    item._id === product._id ? { ...item, qty: item.qty + 1 } : item
                );
            }
            return [...prev, { ...product, qty: 1 }];
        });

        if (exists) {
            toast.success(`${product.name} quantity updated`, { id: `cart-${product._id}` });
        } else {
            toast.success(`${product.name} added to cart`, { id: `cart-${product._id}` });
        }
    }, []);

    const removeFromCart = useCallback((id) => {
        setCart((prev) => prev.filter((item) => item._id !== id));
        toast.error("Item removed from cart", { id: `cart-remove-${id}` });
    }, []);

    const updateQty = useCallback((id, type) => {
        setCart((prev) =>
            prev.map((item) =>
                item._id === id
                    ? {
                        ...item,
                        qty: type === "inc" ? item.qty + 1 : Math.max(1, item.qty - 1),
                    }
                    : item
            )
        );
    }, []);

    const clearCart = useCallback(() => {
        setCart([]);
    }, []);

    const total = useMemo(
        () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
        [cart]
    );

    const value = useMemo(
        () => ({ cart, addToCart, removeFromCart, updateQty, clearCart, total }),
        [cart, addToCart, removeFromCart, updateQty, clearCart, total]
    );

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};

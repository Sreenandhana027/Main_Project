import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export function WishlistProvider({ children }) {
    const [wishlist, setWishlist] = useState(() => {
        try {
            const saved = localStorage.getItem("wishlist");
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    const wishlistRef = useRef(wishlist);
    wishlistRef.current = wishlist;

    useEffect(() => {
        localStorage.setItem("wishlist", JSON.stringify(wishlist));
    }, [wishlist]);

    const addToWishlist = useCallback((item) => {
        const exists = wishlistRef.current.some((w) => w._id === item._id);

        if (!exists) {
            setWishlist((prev) =>
                prev.some((w) => w._id === item._id) ? prev : [...prev, item]
            );
            toast.success(`${item.name} added to wishlist ❤️`, {
                id: `wishlist-${item._id}`,
                position: "bottom-center",
            });
        } else {
            toast("Already in wishlist 💙", {
                id: `wishlist-${item._id}`,
                position: "bottom-center",
            });
        }
    }, []);

    const removeFromWishlist = useCallback((id) => {
        const removedItem = wishlistRef.current.find((w) => w._id === id);
        setWishlist((prev) => prev.filter((w) => w._id !== id));
        toast.error(`${removedItem?.name || "Item"} removed ❌`, {
            id: `wishlist-${id}`,
            position: "bottom-center",
        });
    }, []);

    const toggleWishlist = useCallback((item) => {
        const exists = wishlistRef.current.some((w) => w._id === item._id);
        if (exists) {
            removeFromWishlist(item._id);
        } else {
            addToWishlist(item);
        }
    }, [addToWishlist, removeFromWishlist]);

    const value = useMemo(
        () => ({ wishlist, addToWishlist, removeFromWishlist, toggleWishlist }),
        [wishlist, addToWishlist, removeFromWishlist, toggleWishlist]
    );

    return (
        <WishlistContext.Provider value={value}>
            {children}
        </WishlistContext.Provider>
    );
}

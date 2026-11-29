import { createContext, useCallback, useEffect, useState } from "react";

const CART_STORAGE_KEY = "cartItems";

function readStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function resolveProductId(value) {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === "object") {
    return value._id ?? value.id ?? null;
  }

  return value;
}

function isSameProduct(item, target) {
  const itemId = resolveProductId(item);
  const targetId = resolveProductId(target);

  if (
    itemId === null ||
    itemId === undefined ||
    targetId === null ||
    targetId === undefined
  ) {
    return false;
  }

  return String(itemId) === String(targetId);
}

export const CartContext = createContext({
  cartItems: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
});

/**
 * Proveedor global del estado y operaciones del carrito de compras con persistencia en localStorage.
 */
export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => readStoredCart());

  useEffect(() => {
    try {
      if (cartItems.length === 0) {
        localStorage.removeItem(CART_STORAGE_KEY);
      } else {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
      }
    } catch {
      // Ignorar errores de almacenamiento (p. ej. modo privado restringido)
    }
  }, [cartItems]);

  const addToCart = useCallback((product, quantity = 1) => {
    const prodId = resolveProductId(product);
    if (!product || typeof product !== "object" || prodId === undefined || prodId === null) {
      return;
    }

    const amountToAdd = Number(quantity) > 0 ? Number(quantity) : 1;

    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) =>
        isSameProduct(item, prodId)
      );

      if (existingItem) {
        return prevItems.map((item) =>
          isSameProduct(item, prodId)
            ? { ...item, quantity: (item.quantity || 1) + amountToAdd }
            : item
        );
      }

      return [...prevItems, { ...product, id: prodId, quantity: amountToAdd }];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    const targetId = resolveProductId(productId);
    if (targetId === null || targetId === undefined) {
      return;
    }

    setCartItems((prevItems) =>
      prevItems.filter((item) => !isSameProduct(item, targetId))
    );
  }, []);

  const updateQuantity = useCallback((productId, newQuantity) => {
    const targetId = resolveProductId(productId);
    if (targetId === null || targetId === undefined) {
      return;
    }

    const parsedQuantity = Number(newQuantity);

    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      setCartItems((prevItems) =>
        prevItems.filter((item) => !isSameProduct(item, targetId))
      );
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) =>
        isSameProduct(item, targetId)
          ? { ...item, quantity: parsedQuantity }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

import { createContext, useCallback, useState } from "react";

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
 * Proveedor global del estado y operaciones del carrito de compras.
 */
export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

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

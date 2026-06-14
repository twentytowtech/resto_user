import React from 'react';
import { useSelector } from 'react-redux';

const Cart = () => {
  const cartItems = useSelector((state) => state.cart);

  return (
    <div>
      <h2>Cart</h2>
      <ul>
        {cartItems.length > 0 ? (
          cartItems.map((item, index) => {
            const price = Number(item.price) || 0;

            return (
              <li key={index}>
                {item.title} - RM {price.toFixed(2)}
              </li>
            );
          })
        ) : (
          <li>Your cart is empty</li>
        )}
      </ul>
    </div>
  );
};

export default Cart;

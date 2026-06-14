import React from 'react';
import '../App.css';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
// import FoodList from './FoodList';
import { CartProvider } from '../CartContext';
import Cart from './Cart';

function CartLayout() {
  return (
    <div className="App">
      <CartProvider>
        <Navbar />
        <Cart />
        <Footer />
      </CartProvider>
    </div>
  );
}

export default CartLayout;
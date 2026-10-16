import React, { useRef, useState, useEffect } from 'react';
import { connect } from 'react-redux';
import { FaCheck, FaEdit, FaTimes } from 'react-icons/fa';
import { placeOrder, deleteFromCart, fetchFoods, updateCartItem } from '../actions/actions';
import './CartDetails.scss';
import Receipt from './Receipt';
import FoodDetails from './FoodDetails';

const getCartItemQuantity = (item) => Math.max(1, Number(item.quantity || 1));

const CartDetails = ({
  cartItems,
  onClose,
  dispatchDeleteItem,
  dispatchUpdateItem,
  dispatchPlaceOrder,
  dispatchFetchFoods,
}) => {
  const [quantities, setQuantities] = useState(() => cartItems.map(getCartItemQuantity));
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const componentRef = useRef();
  const statusTimerRef = useRef(null);
  const [orderResult, setOrderResult] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [orderStatus, setOrderStatus] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  useEffect(() => {
    setQuantities(cartItems.map(getCartItemQuantity));
  }, [cartItems]);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) {
        clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  const showOrderStatus = (type, message) => {
    if (statusTimerRef.current) {
      clearTimeout(statusTimerRef.current);
      statusTimerRef.current = null;
    }

    setOrderStatus({ type, message });
  };

  const calculateItemTotal = (item, index) => {
    const qty = quantities[index] || getCartItemQuantity(item);
    let itemTotal = (Number(item.price) + (item.takeaway ? Number(item.takeawayCharge || 0) : 0)) * qty;

    if (item.addons && item.addons.length) {
      item.addons.forEach((addon) => {
        itemTotal += (addon.addOnPrice || 0) * qty;
      });
    }

    if (item.specialRequest && item.specialRequest.length) {
      item.specialRequest.forEach((special) => {
        itemTotal += (special.addOnPrice || 0) * qty;
      });
    }

    if (item.extraRequest && item.extraRequest.length) {
      item.extraRequest.forEach((extra) => {
        itemTotal += (extra.addOnPrice || 0) * qty;
      });
    }

    return itemTotal.toFixed(2);
  };

  const calculateTotal = () => {
    let total = 0;
    cartItems.forEach((item, index) => {
      total += parseFloat(calculateItemTotal(item, index));
    });
    return total.toFixed(2);
  };

  const handleDecrement = (index) => {
    setQuantities((prev) => {
      const updated = [...prev];
      updated[index] = Math.max(1, updated[index] - 1);
      return updated;
    });
  };

  const handleIncrement = (index) => {
    setQuantities((prev) => {
      const updated = [...prev];
      updated[index] += 1;
      return updated;
    });
  };

  const handlePlaceOrder = async () => {
    if (!cartItems.length) {
      showOrderStatus('error', 'Cart is empty');
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      showOrderStatus('error', 'Failed to send order');
      return;
    }

    setLoading(true);
    setOrderStatus(null);

    try {
      const itemsWithQuantities = cartItems.map((item, index) => ({
        ...item,
        quantity: quantities[index] || getCartItemQuantity(item),
      }));

      const response = await dispatchPlaceOrder(itemsWithQuantities, paymentMethod);

      console.log('Order response:', response);

      if (response?.success) {
        showOrderStatus('success', 'Order send successfully');
        setOrderResult(response.raw);
        statusTimerRef.current = setTimeout(() => {
          setShowReceipt(true);
        }, 900);
      } else {
        showOrderStatus('error', 'Failed to send order');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      showOrderStatus('error', 'Failed to send order');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteItem = (index) => {
    dispatchDeleteItem(index);
  };

  const handleEditItem = (item, index) => {
    setEditingItem({
      index,
      item: {
        ...item,
        quantity: quantities[index] || getCartItemQuantity(item),
      },
    });
  };

  const handleUpdateItem = (updatedItem) => {
    if (!editingItem) return;
    dispatchUpdateItem(editingItem.index, updatedItem);
    setEditingItem(null);
  };

  const getAllSelectedRequests = (item) => {
    return [
      ...(item.addons || []).map((r) => ({ ...r, type: 'Addon' })),
      ...(item.specialRequest || []).map((r) => ({ ...r, type: 'Special' })),
      ...(item.extraRequest || []).map((r) => ({ ...r, type: 'Extra' })),
    ];
  };

  const handleReceiptClose = () => {
    setShowReceipt(false);
    setOrderResult(null);
    onClose();
  };

  if (showReceipt && orderResult) {
    return (
      <div className="cart-details-container">
        <Receipt orderData={orderResult} onClose={handleReceiptClose} />
      </div>
    );
  }

  return (
    <>
      <div className="cart-details-container">
        <h2>Cart Details</h2>

        {orderStatus && (
          <div className={`order-status ${orderStatus.type}`} role="status">
            <span className="order-status-icon">
              {orderStatus.type === 'success' ? <FaCheck /> : <FaTimes />}
            </span>
            <span>{orderStatus.message}</span>
          </div>
        )}
        <ul ref={componentRef}>
          {cartItems.length > 0 ? (
            cartItems.map((item, index) => {
              const allRequests = getAllSelectedRequests(item);
              const qty = quantities[index] || getCartItemQuantity(item);

              return (
                <li key={index} className="cart-item">
                  <img src={item.img} alt={item.title} className="cart-item-img" />

                  <div className="cart-item-details">
                    <div className="cart-item-title">{item.title}</div>

                    {item.note && (
                      <div className="cart-item-note">
                        <span>Customer Note :</span> <span>{item.note}</span>
                      </div>
                    )}

                    <div className="cart-item-price">
                      <div className="price-row">
                        <span>Base:</span>
                        <span>
                          RM {item.price.toFixed(2)} x {qty} = RM {(item.price * qty).toFixed(2)}
                        </span>
                      </div>

                      {item.takeaway && (
                        <div className="price-row request-row">
                          <span>Takeaway:</span>
                          <span>+RM {Number(item.takeawayCharge || 0).toFixed(2)} x {qty} = RM {(Number(item.takeawayCharge || 0) * qty).toFixed(2)}</span>
                        </div>
                      )}
                      {allRequests.map((req, idx) => {
                        const unitPrice = req.addOnPrice || 0;
                        const subtotal = unitPrice * qty;

                        return (
                          <div key={idx} className="price-row request-row">
                            <span>{req.name}:</span>
                            <span>
                              +RM {unitPrice.toFixed(2)} x {qty} = RM {subtotal.toFixed(2)}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="cart-item-quantity">
                      <button onClick={() => handleDecrement(index)}>-</button>
                      {qty}
                      <button onClick={() => handleIncrement(index)}>+</button>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="cart-item-delete"
                    onClick={() => handleDeleteItem(index)}
                    aria-label={`Remove ${item.title} from cart`}
                  >
                    &#10006;
                  </button>

                  <button
                    type="button"
                    className="cart-item-edit"
                    onClick={() => handleEditItem(item, index)}
                    aria-label={`Edit ${item.title}`}
                  >
                    <FaEdit />
                  </button>
                </li>
              );
            })
          ) : (
            <li className="empty-cart">Your cart is empty</li>
          )}
        </ul>

        <div className="cart-total">Total: RM {calculateTotal()}</div>

        <div className="payment-method-section">
          <span className="section-label">Payment :</span>

          <label>
            <input
              type="radio"
              name="paymentMethod"
              value="cash"
              checked={paymentMethod === 'cash'}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            Cash
          </label>

          <label>
            <input
              type="radio"
              name="paymentMethod"
              value="e-wallet"
              checked={paymentMethod === 'e-wallet'}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            E-Wallet
          </label>

          <label>
            <input
              type="radio"
              name="paymentMethod"
              value="card"
              checked={paymentMethod === 'card'}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            Debit & Credit
          </label>
        </div>

        <div className="button-group">
          <button onClick={handlePlaceOrder} disabled={loading}>
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>
          <button onClick={onClose} disabled={loading}>
            Close
          </button>
        </div>

        {loading && <div className="loading-indicator">Loading...</div>}
      </div>

      {editingItem && (
        <FoodDetails
          key={`${editingItem.index}-${editingItem.item._id || editingItem.item.title}`}
          food={editingItem.item}
          editMode
          onUpdateCart={handleUpdateItem}
          onClose={() => setEditingItem(null)}
        />
      )}
    </>
  );
};

const mapStateToProps = (state) => ({
  cartItems: state.cart,
});

const mapDispatchToProps = (dispatch) => ({
  dispatchDeleteItem: (index) => dispatch(deleteFromCart(index)),
  dispatchUpdateItem: (index, item) => dispatch(updateCartItem(index, item)),
  dispatchPlaceOrder: (cartItems, paymentMethod) =>
    dispatch(placeOrder(cartItems, paymentMethod)),
  dispatchFetchFoods: () => dispatch(fetchFoods()),
});

export default connect(mapStateToProps, mapDispatchToProps)(CartDetails);
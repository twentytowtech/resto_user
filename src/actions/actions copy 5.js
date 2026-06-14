// actions.js

export const ADD_TO_CART = 'ADD_TO_CART';
export const DELETE_FROM_CART = 'DELETE_FROM_CART';
export const SET_CATEGORIES = 'SET_CATEGORIES';
export const SET_FOODS_BY_CATEGORY = 'SET_FOODS_BY_CATEGORY';
export const PLACE_ORDER_REQUEST = 'PLACE_ORDER_REQUEST';
export const PLACE_ORDER_SUCCESS = 'PLACE_ORDER_SUCCESS';
export const PLACE_ORDER_FAILURE = 'PLACE_ORDER_FAILURE';
export const SET_SCANNED_TABLE_ID = 'SET_SCANNED_TABLE_ID';
export const FETCH_FOODS_REQUEST = 'FETCH_FOODS_REQUEST';
export const FETCH_FOODS_SUCCESS = 'FETCH_FOODS_SUCCESS';
export const FETCH_FOODS_FAILURE = 'FETCH_FOODS_FAILURE';
export const SET_MERCHANTS = 'SET_MERCHANTS';
export const CLEAR_CART = 'CLEAR_CART';

const API_URL = process.env.REACT_APP_API_URL;

const commissionRates = {
  'Main course': 0.20,
  'Side Dish': 0.30,
  'Snacks': 0.10,
  'Desserts': 0.10,
  'Appetizer': 0.10,
  'Alcohol': 0.10,
  'Drinks': 0.10,
  'Soup': 0.10,
};

// ---------- Cart Actions ----------
export const addToCart = (item) => {
  let merchantId = item.merchantId;
  if (!merchantId && item.merchant) {
    merchantId = item.merchant._id;
  }
  if (!merchantId) {
    console.error('addToCart called with item missing merchantId:', item);
  }
  return {
    type: ADD_TO_CART,
    payload: {
      ...item,
      merchantId,
      quantity: 1,
      addons: item.addons || [],
      specialRequest: item.specialRequest || [],
      extraRequest: item.extraRequest || [],
    },
  };
};

export const deleteFromCart = (index) => ({
  type: DELETE_FROM_CART,
  payload: index,
});

export const clearCart = () => ({
  type: CLEAR_CART,
});

// ---------- Category Actions ----------
export const setCategories = (categories) => ({
  type: SET_CATEGORIES,
  payload: categories,
});

export const setFoodsByCategory = (foodsByCategory) => ({
  type: SET_FOODS_BY_CATEGORY,
  payload: foodsByCategory,
});

// ---------- Order Placement ----------
// export const placeOrder = (cartItems) => {
//   return async (dispatch) => {
//     dispatch({ type: PLACE_ORDER_REQUEST });

//     try {
//       const tableId = localStorage.getItem('scannedTableId');
//       if (!tableId) throw new Error('Table ID not found in localStorage');

//       const ordersByMerchant = {};

//       cartItems.forEach((item, idx) => {
//         const merchantId = item.merchantId;
//         if (!merchantId) {
//           console.warn(`Item at index ${idx} missing merchantId, skipping:`, item);
//           return;
//         }

//         if (!ordersByMerchant[merchantId]) {
//           ordersByMerchant[merchantId] = {
//             merchantId,
//             foods: [],
//             amount: 0,
//             commission: 0,
//           };
//         }

//         ordersByMerchant[merchantId].foods.push({
//           foodId: item._id,
//           quantity: item.quantity,
//           requests: item.requests || [],
//         });

//         let itemTotal = item.price * item.quantity;
//         if (item.requests && item.requests.length) {
//           item.requests.forEach((r) => {
//             itemTotal += r.addOnPrice || 0;
//           });
//         }
//         ordersByMerchant[merchantId].amount += itemTotal;

//         const rate = commissionRates[item.category] || 0.10;
//         ordersByMerchant[merchantId].commission += rate * item.quantity;
//       });

//       // Build orders array – payment as a STRING (not an object)
//       const ordersPayload = Object.values(ordersByMerchant).map((order) => ({
//         merchantId: order.merchantId,
//         foods: order.foods,
//         amount: order.amount,
//         commission: order.commission,
//         paidAmount: 0,
//         payment: 'cash', // ⬅️ changed to string
//       }));

//       if (ordersPayload.length === 0) {
//         throw new Error('No valid orders could be created. Ensure every cart item has a merchantId.');
//       }

//       const response = await fetch(`${API_URL}/orders`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ tableId, orders: ordersPayload }),
//       });

//       if (!response.ok) {
//         const errorData = await response.json();
//         if (errorData.errors) {
//           console.error('Order creation errors (per merchant):', errorData.errors);
//         }
//         throw new Error(errorData.error || 'Order placement failed');
//       }

//       const data = await response.json();
//       dispatch({ type: PLACE_ORDER_SUCCESS, payload: data.createdOrders });
//       dispatch(clearCart());
//     } catch (error) {
//       console.error('Order placement error:', error);
//       dispatch({ type: PLACE_ORDER_FAILURE, payload: error.message });
//     }
//   };
// };

// actions.js – updated placeOrder action

export const placeOrder = (cartItems, orderType, paymentMethod) => {
  return async (dispatch) => {
    dispatch({ type: PLACE_ORDER_REQUEST });

    try {
      const tableId = localStorage.getItem('scannedTableId');
      if (!tableId) throw new Error('Table ID not found in localStorage');

      const ordersByMerchant = {};

      cartItems.forEach((item, idx) => {
        const merchantId = item.merchantId;
        if (!merchantId) {
          console.warn(`Item at index ${idx} missing merchantId, skipping:`, item);
          return;
        }

        if (!ordersByMerchant[merchantId]) {
          ordersByMerchant[merchantId] = {
            merchantId,
            foods: [],
            amount: 0,
            commission: 0,
          };
        }

        ordersByMerchant[merchantId].foods.push({
          foodId: item._id,
          quantity: item.quantity,
          requests: item.requests || [],
        });

        let itemTotal = item.price * item.quantity;
        if (item.requests && item.requests.length) {
          item.requests.forEach((r) => {
            itemTotal += r.addOnPrice || 0;
          });
        }
        ordersByMerchant[merchantId].amount += itemTotal;

        const rate = commissionRates[item.category] || 0.10;
        ordersByMerchant[merchantId].commission += rate * item.quantity;
      });

      // Build orders array – include orderType and payment (as string)
      const ordersPayload = Object.values(ordersByMerchant).map((order) => ({
        merchantId: order.merchantId,
        foods: order.foods,
        amount: order.amount,
        commission: order.commission,
        paidAmount: 0,
        payment: paymentMethod,      // e.g., 'cash', 'e-wallet', 'card'
        orderType: orderType,         // e.g., 'dine-in' or 'take-away'
      }));

      if (ordersPayload.length === 0) {
        throw new Error('No valid orders could be created. Ensure every cart item has a merchantId.');
      }

      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tableId, orders: ordersPayload }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.errors) {
          console.error('Order creation errors (per merchant):', errorData.errors);
        }
        throw new Error(errorData.error || 'Order placement failed');
      }

      const data = await response.json();
      dispatch({ type: PLACE_ORDER_SUCCESS, payload: data.createdOrders });
      dispatch(clearCart());
    } catch (error) {
      console.error('Order placement error:', error);
      dispatch({ type: PLACE_ORDER_FAILURE, payload: error.message });
    }
  };
};

// ---------- Food Fetching ----------
export const fetchFoodsRequest = () => ({
  type: FETCH_FOODS_REQUEST,
});

export const fetchFoodsSuccess = (foods) => ({
  type: FETCH_FOODS_SUCCESS,
  payload: foods,
});

export const fetchFoodsFailure = (error) => ({
  type: FETCH_FOODS_FAILURE,
  payload: error,
});

export const fetchFoods = () => {
  return async (dispatch) => {
    dispatch(fetchFoodsRequest());
    try {
      const response = await fetch(`${API_URL}/foods/mfoods`);
      const data = await response.json(); // array of { merchant, foods[] }

      const flattenedFoods = [];
      data.forEach((merchantData) => {
        const merchantId = merchantData.merchant._id;
        merchantData.foods.forEach((food) => {
          flattenedFoods.push({
            ...food,
            merchantId,
            merchant: merchantData.merchant,
          });
        });
      });

      dispatch(fetchFoodsSuccess(flattenedFoods));
    } catch (error) {
      dispatch(fetchFoodsFailure(error.message));
    }
  };
};

// ---------- Table & Merchant ----------
export const setScannedTableId = (tableId) => ({
  type: SET_SCANNED_TABLE_ID,
  payload: tableId,
});

export const setMerchants = (merchants) => ({
  type: SET_MERCHANTS,
  payload: merchants,
});
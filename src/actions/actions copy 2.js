// actions.js

export const ADD_TO_CART = 'ADD_TO_CART';
export const DELETE_FROM_CART = 'DELETE_FROM_CART';
export const SET_CATEGORIES = 'SET_CATEGORIES';
export const SET_FOODS_BY_CATEGORY = 'SET_FOODS_BY_CATEGORY';
export const PLACE_ORDER_REQUEST = 'PLACE_ORDER_REQUEST';
export const PLACE_ORDER_SUCCESS = 'PLACE_ORDER_SUCCESS';
export const PLACE_ORDER_FAILURE = 'PLACE_ORDER_FAILURE';
export const SET_SCANNED_TABLE_ID = 'SET_SCANNED_TABLE_ID';


const API_URL = process.env.REACT_APP_API_URL;




export const addToCart = (item) => ({
  type: ADD_TO_CART,
  payload: {
    ...item,
    img: item.img,
    requests: item.requests,
    quantity: 1,

  },
});

export const deleteFromCart = (index) => ({
  type: DELETE_FROM_CART,
  payload: index,
});

export const setCategories = (categories) => ({
  type: SET_CATEGORIES,
  payload: categories,
});

export const setFoodsByCategory = (foodsByCategory) => ({
  type: SET_FOODS_BY_CATEGORY,
  payload: foodsByCategory,
});

// export const placeOrder = (amount, foods) => {
//   return async (dispatch) => {
//     dispatch({ type: PLACE_ORDER_REQUEST });

//     try {
//       const response = await fetch(`${API_URL}/orders`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           tableId: '65abc4cb2355ac14ef06f1c9',
//           amount,
//           foods,
//         }),
//       });

//       if (!response.ok) {
//         throw new Error('Order placement failed');
//       }

//       const data = await response.json();
//       dispatch({ type: PLACE_ORDER_SUCCESS, payload: data });
//     } catch (error) {
//       dispatch({ type: PLACE_ORDER_FAILURE, payload: error.message });
//     }
//   };
// };

// export const placeOrder = (tableId, amount, foods) => {
//   return async (dispatch) => {
//     dispatch({ type: PLACE_ORDER_REQUEST });

//     try {
//       const response = await fetch(`${API_URL}/orders`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           tableId, // Use the provided tableId
//           amount,
//           foods,
//         }),
//       });

//       if (!response.ok) {
//         throw new Error('Order placement failed');
//       }

//       const data = await response.json();
//       dispatch({ type: PLACE_ORDER_SUCCESS, payload: data });
//     } catch (error) {
//       dispatch({ type: PLACE_ORDER_FAILURE, payload: error.message });
//     }
//   };
// };


// export const placeOrder = (amount, foods) => {
//   return async (dispatch) => {
//     dispatch({ type: PLACE_ORDER_REQUEST });

//     try {
//       // Retrieve the scannedTableId from localStorage
//       const tableId = localStorage.getItem('scannedTableId');

//       if (!tableId) {
//         throw new Error('Scanned tableId not found in localStorage');
//       }

//       const response = await fetch(`${API_URL}/orders`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           tableId, // Use the retrieved tableId from localStorage
//           amount,
//           foods,
//         }),
//       });

//       if (!response.ok) {
//         throw new Error('Order placement failed');
//       }

//       const data = await response.json();
//       dispatch({ type: PLACE_ORDER_SUCCESS, payload: data });
//     } catch (error) {
//       dispatch({ type: PLACE_ORDER_FAILURE, payload: error.message });
//     }
//   };
// };


// export const placeOrder = (amount, foods) => {
//   return async (dispatch) => {
//     dispatch({ type: PLACE_ORDER_REQUEST });

//     try {
//       // Retrieve the scannedTableId from localStorage
//       const tableId = localStorage.getItem('scannedTableId');

//       if (!tableId) {
//         throw new Error('Scanned tableId not found in localStorage');
//       }

//       // Create an array to store items grouped by category
//       const itemsByCategory = {};

//       foods.forEach((item) => {
//         // Check if the category exists in the itemsByCategory object
//         if (!itemsByCategory[item.category]) {
//           itemsByCategory[item.category] = [];
//         }

//         // Add the item to the respective category
//         itemsByCategory[item.category].push({
//           foodId: item._id,
//           quantity: item.quantity,
//         });
//       });

//       // Dispatch place order for each category
//       for (const category in itemsByCategory) {
//         const response = await fetch(`${API_URL}/orders`, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           body: JSON.stringify({
//             tableId, // Use the retrieved tableId from localStorage
//             amount,
//             foods: itemsByCategory[category],
//           }),
//         });

//         if (!response.ok) {
//           throw new Error(`Order placement failed for category ${category}`);
//         }

//         // Print the order based on the category
//         if (category === 'Main course' || category === 'Side Dish') {
//           printOrderInKitchen(itemsByCategory[category]);
//         } else {
//           printOrderInCashier(itemsByCategory[category]);
//         }
//       }

//       dispatch({ type: PLACE_ORDER_SUCCESS });

//     } catch (error) {
//       dispatch({ type: PLACE_ORDER_FAILURE, payload: error.message });
//     }
//   };
// };

const commissionRates = {
  'Main course': 0.20,
  'Side Dish': 0.10,
  'Snacks': 0.10,
  'Desserts': 0.10,
  'Appetizer': 0.10,
  'Alcohol': 0.10,
  'Drinks': 0.10,
  'Soup':0.10,
 };
 
export const placeOrder = (amount, foods) => {
  return async (dispatch) => {
    dispatch({ type: PLACE_ORDER_REQUEST });

    try {
      // Retrieve the scannedTableId and merchantId from localStorage
      const tableId = localStorage.getItem('scannedTableId');
      const merchantId = localStorage.getItem('merchantId');

      if (!tableId) {
        throw new Error('Scanned tableId not found in localStorage');
      }
      
      if (!merchantId) {
        throw new Error('MerchantId not found in localStorage');
      }

      // Calculate total commission based on food categories
      let totalCommission = 0;
      foods.forEach((item) => {
        const categoryCommission = commissionRates[item.category] || 0.10; // Default to 0.10 if category not found
        totalCommission += categoryCommission * item.quantity;
      });

      // Calculate SST and service charge
      const sst = amount * 0.08; // 8% SST
      const serviceCharge = amount * 0.10; // 10% service charge
      const totalAmount = amount + sst + serviceCharge;

      // Calculate the adjustment value based on the total amount
  

      // Create an array to store items grouped by category
      const itemsByCategory = {};

      foods.forEach((item) => {
        // Check if the category exists in the itemsByCategory object
        if (!itemsByCategory[item.category]) {
          itemsByCategory[item.category] = [];
        }

        // Add the item to the respective category
        itemsByCategory[item.category].push({
          foodId: item._id,
          quantity: item.quantity,
          requests: item.requests, // Include requests data here
        });
      });

      const orderDetails = [];

      // Dispatch place order for each category
      for (const category in itemsByCategory) {
        const response = await fetch(`${API_URL}/orders`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            merchantId: `${merchantId}`
          },
          body: JSON.stringify({
            tableId,
            merchantId, 
            amount,
            commission: totalCommission, 
            sst,
            serviceCharge,
           
            foods: itemsByCategory[category],
          }),
        });

        if (!response.ok) {
          throw new Error(`Order placement failed for category ${category}`);
        }

        const data = await response.json();

        orderDetails.push({
          category,
          orderId: data._id, // Assuming your order response contains an orderId
        });

        // Print the order based on the category
        // if (category === 'Main course' || category === 'Side Dish') {
        //   printOrderInKitchen(itemsByCategory[category], tableId, data._id);
        // } else {
        //   printOrderInCashier(itemsByCategory[category], tableId, data._id);
        // }
      }

      dispatch({ type: PLACE_ORDER_SUCCESS, payload: orderDetails });

    } catch (error) {
      dispatch({ type: PLACE_ORDER_FAILURE, payload: error.message });
    }
  };
};
//  export const placeOrder = (amount, foods) => {
//   return async (dispatch) => {
//     dispatch({ type: PLACE_ORDER_REQUEST });

//     try {
//       // Retrieve the scannedTableId from localStorage
//       const tableId = localStorage.getItem('scannedTableId');
//       const merchantId = localStorage.getItem('merchantId');

//       if (!tableId) {
//         throw new Error('Scanned tableId not found in localStorage');
//       }
      
//       if (!merchantId) {
//         throw new Error('MerchantId not found in localStorage');
//       }

//       // Calculate total commission based on food categories
//       let totalCommission = 0;
//       foods.forEach((item) => {
//         const categoryCommission = commissionRates[item.category] || 0.10; // Default to 0.10 if category not found
//         totalCommission += categoryCommission * item.quantity;
//       });

//       // Calculate SST and service charge
//       const sst = amount * 0.08; // 8% SST
//       const serviceCharge = amount * 0.10; // 10% service charge

//       // Create an array to store items grouped by category
//       const itemsByCategory = {};

//       foods.forEach((item) => {
//         // Check if the category exists in the itemsByCategory object
//         if (!itemsByCategory[item.category]) {
//           itemsByCategory[item.category] = [];
//         }

//         // Add the item to the respective category
//         itemsByCategory[item.category].push({
//           foodId: item._id,
//           quantity: item.quantity,
//           requests: item.requests, // Include requests data here
//         });
//       });

//       const orderDetails = [];

//       // Dispatch place order for each category
//       for (const category in itemsByCategory) {
//         const response = await fetch(`${API_URL}/orders`, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             merchantId: `${merchantId}`
//           },
//           body: JSON.stringify({
//             tableId, // Use the retrieved tableId from localStorage
//             amount,
//             commission: totalCommission, // Pass total commission for the order
//             sst,
//             serviceCharge,
//             foods: itemsByCategory[category],
//           }),
//         });

//         if (!response.ok) {
//           throw new Error(`Order placement failed for category ${category}`);
//         }

//         const data = await response.json();

//         orderDetails.push({
//           category,
//           orderId: data._id, // Assuming your order response contains an orderId
//         });

//         // Print the order based on the category
//         if (category === 'Main course' || category === 'Side Dish') {
//           printOrderInKitchen(itemsByCategory[category], tableId, data._id);
//         } else {
//           printOrderInCashier(itemsByCategory[category], tableId, data._id);
//         }
//       }

//       dispatch({ type: PLACE_ORDER_SUCCESS, payload: orderDetails });

//     } catch (error) {
//       dispatch({ type: PLACE_ORDER_FAILURE, payload: error.message });
//     }
//   };
// };

//  export const placeOrder = (amount, foods) => {
//   return async (dispatch) => {
//     dispatch({ type: PLACE_ORDER_REQUEST });

//     try {
//       // Retrieve the scannedTableId from localStorage
//       const tableId = localStorage.getItem('scannedTableId');
//       const merchantId = localStorage.getItem('merchantId');

//       if (!tableId) {
//         throw new Error('Scanned tableId not found in localStorage');
//       }
      
//       if (!merchantId) {
//         throw new Error('MerchantId not found in localStorage');
//       }

//       // Calculate total commission based on food categories
//       let totalCommission = 0;
//       foods.forEach((item) => {
//         const categoryCommission = commissionRates[item.category] || 0.10; // Default to 0.10 if category not found
//         totalCommission += categoryCommission * item.quantity;
//       });

//       // Calculate SST and service charge
//       const sst = amount * 0.08; // 8% SST
//       const serviceCharge = amount * 0.10; // 10% service charge

//       // Create an array to store items grouped by category
//       const itemsByCategory = {};

//       foods.forEach((item) => {
//         // Check if the category exists in the itemsByCategory object
//         if (!itemsByCategory[item.category]) {
//           itemsByCategory[item.category] = [];
//         }

//         // Add the item to the respective category
//         itemsByCategory[item.category].push({
//           foodId: item._id,
//           quantity: item.quantity,
//         });
//       });

//       const orderDetails = [];

//       // Dispatch place order for each category
//       for (const category in itemsByCategory) {
//         const response = await fetch(`${API_URL}/orders`, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             merchantId: `${merchantId}`
//           },
//           body: JSON.stringify({
//             tableId, // Use the retrieved tableId from localStorage
//             amount,
//             commission: totalCommission, // Pass total commission for the order
//             sst,
//             serviceCharge,
//             foods: itemsByCategory[category],
//           }),
//         });

//         if (!response.ok) {
//           throw new Error(`Order placement failed for category ${category}`);
//         }

//         const data = await response.json();

//         orderDetails.push({
//           category,
//           orderId: data._id, // Assuming your order response contains an orderId
//         });

//         // Print the order based on the category
//         if (category === 'Main course' || category === 'Side Dish') {
//           printOrderInKitchen(itemsByCategory[category], tableId, data._id);
//         } else {
//           printOrderInCashier(itemsByCategory[category], tableId, data._id);
//         }
//       }

//       dispatch({ type: PLACE_ORDER_SUCCESS, payload: orderDetails });

//     } catch (error) {
//       dispatch({ type: PLACE_ORDER_FAILURE, payload: error.message });
//     }
//   };
// };


// export const placeOrder = (amount, foods) => {
//   return async (dispatch) => {
//     dispatch({ type: PLACE_ORDER_REQUEST });

//     try {
//       // Retrieve the scannedTableId from localStorage
//       const tableId = localStorage.getItem('scannedTableId');

//       if (!tableId) {
//         throw new Error('Scanned tableId not found in localStorage');
//       }

//       // Calculate total commission based on food categories
//       let totalCommission = 0;
//       foods.forEach((item) => {
//         const categoryCommission = commissionRates[item.category] || 0.10; // Default to 0.10 if category not found
//         totalCommission += categoryCommission * item.quantity;
//       });

//       // Calculate SST and service charge
//       const sst = amount * 0.08; // 8% SST
//       const serviceCharge = amount * 0.10; // 10% service charge

//       // Create an array to store items grouped by category
//       const itemsByCategory = {};

//       foods.forEach((item) => {
//         // Check if the category exists in the itemsByCategory object
//         if (!itemsByCategory[item.category]) {
//           itemsByCategory[item.category] = [];
//         }

//         // Add the item to the respective category
//         itemsByCategory[item.category].push({
//           foodId: item._id,
//           quantity: item.quantity,
//         });
//       });

//       const orderDetails = [];

//       // Dispatch place order for each category
//       for (const category in itemsByCategory) {
//         const response = await fetch(`${API_URL}/orders`, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             merchantId: `${merchantId}`
//           },
//           body: JSON.stringify({
//             tableId, // Use the retrieved tableId from localStorage
//             amount,
//             commission: totalCommission, // Pass total commission for the order
//             sst,
//             serviceCharge,
//             foods: itemsByCategory[category],
//           }),
//         });

//         if (!response.ok) {
//           throw new Error(`Order placement failed for category ${category}`);
//         }

//         const data = await response.json();

//         orderDetails.push({
//           category,
//           orderId: data._id, // Assuming your order response contains an orderId
//         });

//         // Print the order based on the category
//         if (category === 'Main course' || category === 'Side Dish') {
//           printOrderInKitchen(itemsByCategory[category], tableId, data._id);
//         } else {
//           printOrderInCashier(itemsByCategory[category], tableId, data._id);
//         }
//       }

//       dispatch({ type: PLACE_ORDER_SUCCESS, payload: orderDetails });

//     } catch (error) {
//       dispatch({ type: PLACE_ORDER_FAILURE, payload: error.message });
//     }
//   };
// };


// bellow code working 3/4/2024

// export const placeOrder = (amount, foods) => {
//   return async (dispatch) => {
//     dispatch({ type: PLACE_ORDER_REQUEST });

//     try {
//       // Retrieve the scannedTableId from localStorage
//       const tableId = localStorage.getItem('scannedTableId');

//       if (!tableId) {
//         throw new Error('Scanned tableId not found in localStorage');
//       }

//       // Calculate total commission based on food categories
//       let totalCommission = 0;
//       foods.forEach((item) => {
//         const categoryCommission = commissionRates[item.category] || 0.10; // Default to 0.10 if category not found
//         totalCommission += categoryCommission * item.quantity;
//       });

//       // Create an array to store items grouped by category
//       const itemsByCategory = {};

//       foods.forEach((item) => {
//         // Check if the category exists in the itemsByCategory object
//         if (!itemsByCategory[item.category]) {
//           itemsByCategory[item.category] = [];
//         }

//         // Add the item to the respective category
//         itemsByCategory[item.category].push({
//           foodId: item._id,
//           quantity: item.quantity,
//         });
//       });

//       const orderDetails = [];

//       // Dispatch place order for each category
//       for (const category in itemsByCategory) {
//         const response = await fetch(`${API_URL}/orders`, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//           },
//           body: JSON.stringify({
//             tableId, // Use the retrieved tableId from localStorage
//             amount,
//             commission: totalCommission, // Pass total commission for the order
//             foods: itemsByCategory[category],
//           }),
//         });

//         if (!response.ok) {
//           throw new Error(`Order placement failed for category ${category}`);
//         }

//         const data = await response.json();

//         orderDetails.push({
//           category,
//           orderId: data._id, // Assuming your order response contains an orderId
//         });

//         // Print the order based on the category
//         if (category === 'Main course' || category === 'Side Dish') {
//           printOrderInKitchen(itemsByCategory[category], tableId, data._id);
//         } else {
//           printOrderInCashier(itemsByCategory[category], tableId, data._id);
//         }
//       }

//       dispatch({ type: PLACE_ORDER_SUCCESS, payload: orderDetails });

//     } catch (error) {
//       dispatch({ type: PLACE_ORDER_FAILURE, payload: error.message });
//     }
//   };
// };

// const printOrderInKitchen = (foods) => {
//   // Implement the logic to print the order in the kitchen
//   console.log('Printing order in the kitchen:', foods);
// };

// const printOrderInCashier = (foods) => {
//   // Implement the logic to print the order in the cashier
//   console.log('Printing order in the cashier:', foods);
// };
export const setScannedTableId = (tableId) => ({
  type: SET_SCANNED_TABLE_ID,
  payload: tableId,
});

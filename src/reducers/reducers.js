// reducers.js

import {
  ADD_TO_CART,
  DELETE_FROM_CART,
  UPDATE_CART_ITEM,
  SET_CATEGORIES,
  SET_FOODS_BY_CATEGORY,
  PLACE_ORDER_REQUEST,
  PLACE_ORDER_SUCCESS,
  PLACE_ORDER_FAILURE,
  SET_SCANNED_TABLE_ID,
  FETCH_FOODS_REQUEST,
  FETCH_FOODS_SUCCESS,
  FETCH_FOODS_FAILURE,
} from '../actions/actions';

const getCartItemQuantity = (item) => Math.max(1, Number(item.quantity || 1));

const getFoodId = (item) => item?._id || item?.foodId || '';

const normalizeRequestList = (items = []) =>
  items
    .map((item) => ({
      id: item?._id || item?.id || item?.name || '',
      name: item?.name || '',
      price: Number(item?.addOnPrice || 0),
    }))
    .sort((a, b) => `${a.id}-${a.name}-${a.price}`.localeCompare(`${b.id}-${b.name}-${b.price}`));

const getCartItemSignature = (item) =>
  JSON.stringify({
    foodId: getFoodId(item),
    note: (item?.note || '').trim(),
    takeaway: item?.takeaway === true,
    takeawayCharge: item?.takeaway ? Number(item.takeawayCharge || 0) : 0,
    addons: normalizeRequestList(item?.addons),
    specialRequest: normalizeRequestList(item?.specialRequest),
    extraRequest: normalizeRequestList(item?.extraRequest),
  });
const initialState = {
  cart: [],
  categories: [],
  foodsByCategory: {},
  order: {
    loading: false,
    success: null,
    error: null,
  },
  scannedTableId: null,
  foods: [], // Add foods array to initial state
};

const rootReducer = (state = initialState, action) => {
  switch (action.type) {
    case ADD_TO_CART: {
      const incomingItem = action.payload;
      const incomingSignature = getCartItemSignature(incomingItem);
      const existingItemIndex = state.cart.findIndex(
        (item) => getCartItemSignature(item) === incomingSignature
      );

      if (existingItemIndex === -1) {
        return {
          ...state,
          cart: [...state.cart, incomingItem],
        };
      }

      const updatedCart = state.cart.map((item, index) => {
        if (index !== existingItemIndex) return item;

        return {
          ...item,
          quantity: getCartItemQuantity(item) + getCartItemQuantity(incomingItem),
        };
      });

      return {
        ...state,
        cart: updatedCart,
      };
    }
    case DELETE_FROM_CART:
      const updatedCart = state.cart.filter((item, index) => index !== action.payload);
      return {
        ...state,
        cart: updatedCart,
      };

    case UPDATE_CART_ITEM:
      return {
        ...state,
        cart: state.cart.map((item, index) =>
          index === action.payload.index ? action.payload.item : item
        ),
      };
    case SET_CATEGORIES:
      return {
        ...state,
        categories: action.payload,
      };

    case SET_FOODS_BY_CATEGORY:
      return {
        ...state,
        foodsByCategory: action.payload,
      };

    case PLACE_ORDER_REQUEST:
      return {
        ...state,
        order: {
          loading: true,
          success: null,
          error: null,
        },
      };

    case PLACE_ORDER_SUCCESS:
      return {
        ...state,
        order: {
          loading: false,
          success: action.payload,
          error: null,
        },
        cart: [], // Clear the cart after successful order placement
      };

    case PLACE_ORDER_FAILURE:
      return {
        ...state,
        order: {
          loading: false,
          success: null,
          error: action.payload,
        },
      };

    case SET_SCANNED_TABLE_ID:
      return {
        ...state,
        scannedTableId: action.payload,
      };

    case FETCH_FOODS_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case FETCH_FOODS_SUCCESS:
      return {
        ...state,
        foods: action.payload,
        loading: false,
      };

    case FETCH_FOODS_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    default:
      return state;
  }
};

export default rootReducer;

import React, { useState, useEffect, useMemo } from 'react';
import { connect } from 'react-redux';
import { Container } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import FoodDetails from './FoodDetails';
import './foodlist.scss';

const FoodList = ({ cartItems = [] }) => {
  const [foods, setFoods] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [searchTerm, setSearchTerm] = useState(
    localStorage.getItem('foodSearchTerm') || ''
  );
  const [selectedCategory, setSelectedCategory] = useState(
    localStorage.getItem('selectedCategoryFilter') || 'all'
  );

  const apiUrl = process.env.REACT_APP_API_URL;

  useEffect(() => {
    const merchantId = localStorage.getItem('merchantId');

    if (!merchantId) {
      console.error('Merchant ID not found in local storage');
      return;
    }

    fetch(`${apiUrl}/foods/mfoods?merchantId=${merchantId}`)
      .then((response) => response.json())
      .then((data) => {
        const safeFoods = Array.isArray(data) ? data : [];

        setFoods(
          safeFoods.sort((a, b) =>
            (a.title || '').localeCompare(b.title || '')
          )
        );
      })
      .catch((error) => console.error('Error fetching data:', error));
  }, [apiUrl]);

  useEffect(() => {
    const handleFoodSearchChanged = (event) => {
      const value = event.detail || '';
      setSearchTerm(value);
      localStorage.setItem('foodSearchTerm', value);
    };

    window.addEventListener('foodSearchChanged', handleFoodSearchChanged);

    return () => {
      window.removeEventListener('foodSearchChanged', handleFoodSearchChanged);
    };
  }, []);

  const categoryTabs = useMemo(() => {
    const uniqueMap = new Map();

    foods.forEach((food) => {
      (food.categories || []).forEach((cat) => {
        if (!cat?.isActive) return;

        const id = cat?._id || cat;
        const name = cat?.categoryName || 'Others';

        if (id && !uniqueMap.has(id)) {
          uniqueMap.set(id, { id, name });
        }
      });
    });

    return [{ id: 'all', name: 'All' }, ...Array.from(uniqueMap.values())];
  }, [foods]);

  const filteredFoods = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return foods.filter((food) => {
      const matchCategory =
        selectedCategory === 'all' ||
        (food.categories || []).some((cat) => {
          const catId = cat?._id || cat;
          return catId === selectedCategory;
        });

      const matchSearch =
        !term || (food.title || '').toLowerCase().includes(term);

      return matchCategory && matchSearch;
    });
  }, [foods, selectedCategory, searchTerm]);
  const cartQuantityByFoodId = useMemo(() => {
    return cartItems.reduce((quantityMap, item) => {
      const foodId = item._id || item.foodId;
      if (!foodId) return quantityMap;

      quantityMap[foodId] =
        (quantityMap[foodId] || 0) + Math.max(1, Number(item.quantity || 1));

      return quantityMap;
    }, {});
  }, [cartItems]);

  const isFoodOrderable = (food) => {
    const isScheduled =
      food.schedulingEnabled &&
      food.schedule?.length > 0 &&
      isCurrentDuration(food.schedule[0].startTime, food.schedule[0].endTime);

    const showAsAvailable =
      !food.schedulingEnabled || food.schedule?.length === 0 || isScheduled;

    return showAsAvailable && food.inStock;
  };

  const handleViewClick = (food) => {
    if (!isFoodOrderable(food)) return;
    setSelectedFood({ ...food, merchantId: food.merchantId });
  };

  const handleCloseDetails = () => {
    setSelectedFood(null);
  };

  const isCurrentDuration = (startTime, endTime) => {
    const currentTime = new Date();
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();

    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);

    return (
      (currentHour > startHour ||
        (currentHour === startHour && currentMinute >= startMinute)) &&
      (currentHour < endHour ||
        (currentHour === endHour && currentMinute <= endMinute))
    );
  };

  return (
    <Container maxWidth="sm" className="food-wrapper">
      <div className="merchant-carousel">
        {categoryTabs.map((category) => (
          <button
            key={category.id}
            className={`merchant-chip ${
              selectedCategory === category.id ? 'active' : ''
            }`}
            onClick={() => {
              setSelectedCategory(category.id);
              localStorage.setItem('selectedCategoryFilter', category.id);
            }}
          >
            {category.name}
          </button>
        ))}
      </div>

      {filteredFoods.length === 0 ? (
        <div className="no-food-result">No foods found.</div>
      ) : (
        <div className="food-list-vertical">
          {filteredFoods.map((food) => {
            const isScheduled =
              food.schedulingEnabled &&
              food.schedule?.length > 0 &&
              isCurrentDuration(
                food.schedule[0].startTime,
                food.schedule[0].endTime
              );

            const showAsAvailable =
              !food.schedulingEnabled ||
              food.schedule?.length === 0 ||
              isScheduled;

            const isDisabled = !showAsAvailable || !food.inStock;
            const cartQuantity = cartQuantityByFoodId[food._id] || 0;

            return (
              <div
                key={food._id}
                className={`food-row ${isDisabled ? 'disabled' : ''}`}
              >
                {cartQuantity > 0 && (
                  <div className="food-cart-badge" aria-label={`${cartQuantity} in cart`}>
                    {cartQuantity}
                  </div>
                )}

                <div
                  className="food-thumb-wrap"
                  onClick={() => handleViewClick(food)}
                >
                  <img
                    src={food.img}
                    alt={food.title}
                    className="food-thumb"
                  />
                </div>

                <div className="food-info">
                  <div
                    className="food-content"
                    onClick={() => handleViewClick(food)}
                  >
                    <h3 className="food-title">{food.title}</h3>

                    <p className="food-desc">
                      {food.desc ||
                        food.description ||
                        'Fresh and delicious menu item prepared for your order.'}
                    </p>

                    {!food.inStock && (
                      <div className="stock-text">Out of Stock</div>
                    )}

                    {!showAsAvailable && (
                      <div className="stock-text">Not Available Now</div>
                    )}
                  </div>

                  <div className="food-bottom">
                    <button
                      className="price-add-btn"
                      disabled={isDisabled}
                      onClick={() => handleViewClick(food)}
                    >
                      <span className="btn-price">
                        RM {Number(food.price || 0).toFixed(2)}
                      </span>
                      <span className="btn-icon">
                        <AddIcon fontSize="small" />
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedFood && (
        <FoodDetails food={selectedFood} onClose={handleCloseDetails} />
      )}
    </Container>
  );
};

const mapStateToProps = (state) => ({
  cartItems: state.cart || [],
});

export default connect(mapStateToProps)(FoodList);

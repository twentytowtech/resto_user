import React, { useState, useEffect, useMemo } from 'react';
import { connect } from 'react-redux';
import { Container } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { addToCart } from '../actions/actions';
import FoodDetails from './FoodDetails';
import './foodlist.scss';

const FoodList = ({ addToCart }) => {
  const [merchantsData, setMerchantsData] = useState([]);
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

    fetch(`${apiUrl}/foods/mfoods`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ merchantId }),
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          console.error('API error:', data);
          return [];
        }

        return data;
      })
      .then((data) => {
        const safeFoods = Array.isArray(data) ? data : [];

        const sortedFoods = [...safeFoods].sort((a, b) =>
          (a.title || '').localeCompare(b.title || '')
        );

        setMerchantsData([
          {
            merchant: {
              _id: merchantId,
              name: 'Merchant',
            },
            foods: sortedFoods,
          },
        ]);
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

  const handleViewClick = (food, merchantId) => {
    setSelectedFood({ ...food, merchantId });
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

  const categoryTabs = useMemo(() => {
    const uniqueMap = new Map();

    merchantsData.forEach((item) => {
      (item.foods || []).forEach((food) => {
        (food.categories || []).forEach((cat) => {
          const id = cat?._id || cat;
          const name = cat?.categoryName || 'Others';

          if (id && !uniqueMap.has(id)) {
            uniqueMap.set(id, { id, name });
          }
        });
      });
    });

    return [{ id: 'all', name: 'All' }, ...Array.from(uniqueMap.values())];
  }, [merchantsData]);

  const filteredMerchantsData = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return merchantsData
      .map((item) => {
        let filteredFoods = [...(item.foods || [])];

        if (selectedCategory !== 'all') {
          filteredFoods = filteredFoods.filter((food) =>
            (food.categories || []).some((cat) => {
              const catId = cat?._id || cat;
              return catId === selectedCategory;
            })
          );
        }

        if (term) {
          filteredFoods = filteredFoods.filter((food) =>
            (food?.title || '').toLowerCase().includes(term)
          );
        }

        return {
          ...item,
          foods: filteredFoods,
        };
      })
      .filter((item) => item.foods.length > 0);
  }, [merchantsData, selectedCategory, searchTerm]);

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

      {filteredMerchantsData.length === 0 ? (
        <div className="no-food-result">No foods found.</div>
      ) : (
        filteredMerchantsData.map(({ merchant, foods }) => (
          <div key={merchant._id} className="merchant-section">
            <div className="food-list-vertical">
              {foods.map((food) => {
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

                return (
                  <div
                    key={food._id}
                    className={`food-row ${isDisabled ? 'disabled' : ''}`}
                  >
                    <div
                      className="food-thumb-wrap"
                      onClick={() => handleViewClick(food, merchant._id)}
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
                        onClick={() => handleViewClick(food, merchant._id)}
                      >
                        <h3 className="food-title">{food.title}</h3>

                        <p className="food-desc">
                          {food.desc ||
                            food.description ||
                            'Fresh and delicious menu item prepared for your order.'}
                        </p>

                        <div className="food-meta">
                          <span>$$</span>
                        </div>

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
                          onClick={() => handleViewClick(food, merchant._id)}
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
          </div>
        ))
      )}

      {selectedFood && (
        <FoodDetails food={selectedFood} onClose={handleCloseDetails} />
      )}
    </Container>
  );
};

export default connect(null, { addToCart })(FoodList);
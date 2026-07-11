import React, { useState } from 'react';
import { connect } from 'react-redux';
import { addToCart } from '../actions/actions';
import './foodDetails.scss';

const FoodDetails = ({ food, addToCart, onClose }) => {
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [selectedSpecial, setSelectedSpecial] = useState([]);
  const [selectedExtra, setSelectedExtra] = useState([]);
  const [activeTab, setActiveTab] = useState('addons');
  const [note, setNote] = useState('');

  const addons = food.addons || [];
  const specialItems = food.specialRequest?.items || [];
  const extraItems = food.extraRequest || [];

  const getItemKey = (item, index) => item._id || item.id || index;

  const toggleSelection = (key, category) => {
    if (category === 'addons') {
      setSelectedAddons((prev) =>
        prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
      );
    }

    if (category === 'special') {
      if (food.specialRequest?.multiSelect) {
        setSelectedSpecial((prev) =>
          prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
        );
      } else {
        setSelectedSpecial((prev) => (prev.includes(key) ? [] : [key]));
      }
    }

    if (category === 'extra') {
      setSelectedExtra((prev) =>
        prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
      );
    }
  };

  const calculateExtraTotal = () => {
    const sum = (items, selected) =>
      items
        .filter((item, index) => selected.includes(getItemKey(item, index)))
        .reduce((acc, item) => acc + Number(item.addOnPrice || 0), 0);

    return (
      sum(addons, selectedAddons) +
      sum(specialItems, selectedSpecial) +
      sum(extraItems, selectedExtra)
    );
  };

  const finalPrice = Number(food.price || 0) + calculateExtraTotal();
  const isOutOfStock = food.inStock === false;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const cartItem = {
      ...food,
      note: note.trim(),
      addons: addons.filter((item, index) =>
        selectedAddons.includes(getItemKey(item, index))
      ),
      specialRequest: specialItems.filter((item, index) =>
        selectedSpecial.includes(getItemKey(item, index))
      ),
      extraRequest: extraItems.filter((item, index) =>
        selectedExtra.includes(getItemKey(item, index))
      ),
      finalPrice,
    };

    addToCart(cartItem);
    onClose();
  };

  const tabs = [
    { id: 'addons', label: 'Addons', count: addons.length },
    { id: 'special', label: 'Special', count: specialItems.length },
    { id: 'extra', label: 'Extra', count: extraItems.length },
  ].filter((tab) => tab.count > 0);

  const hasAnyRequests = tabs.length > 0;

  return (
    <div className="food-details-overlay">
      <div className="food-details-container">
        <div className="food-details-header">
          <h2>{food.title}</h2>
        </div>

        <div className="food-details-content">
          <div className="food-info-section">
            {food.img ? (
              <img src={food.img} alt={food.title} className="food-image" />
            ) : (
              <div className="food-image placeholder">No Image</div>
            )}

            <div className="food-meta">
              <p className="food-desc">
                {food.desc || food.description || 'No description available.'}
              </p>
              <p className="price">
                Base Price: RM {Number(food.price || 0).toFixed(2)}
              </p>
              <p className="total-price">
                Total: RM {Number(finalPrice).toFixed(2)}
              </p>
            </div>
          </div>

          {hasAnyRequests ? (
            <>
              <div className="tab-navigation">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label} ({tab.count})
                  </button>
                ))}
              </div>

              <div className="tab-content">
                {activeTab === 'addons' && addons.length > 0 && (
                  <div className="optionSection">
                    {addons.map((item, index) => {
                      const key = getItemKey(item, index);

                      return (
                        <div key={key} className="optionItem">
                          <input
                            id={`addon-${key}`}
                            type="checkbox"
                            checked={selectedAddons.includes(key)}
                            onChange={() => toggleSelection(key, 'addons')}
                          />
                          <label htmlFor={`addon-${key}`}>
                            <span>{item.name}</span>
                            <span>
                              +RM {Number(item.addOnPrice || 0).toFixed(2)}
                            </span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                )}

                {activeTab === 'special' && specialItems.length > 0 && (
                  <div className="optionSection">
                    {specialItems.map((item, index) => {
                      const key = getItemKey(item, index);

                      return (
                        <div key={key} className="optionItem">
                          <input
                            id={`special-${key}`}
                            type={
                              food.specialRequest?.multiSelect
                                ? 'checkbox'
                                : 'radio'
                            }
                            name="specialRequest"
                            checked={selectedSpecial.includes(key)}
                            onChange={() => toggleSelection(key, 'special')}
                          />
                          <label htmlFor={`special-${key}`}>
                            <span>{item.name}</span>
                            <span>
                              +RM {Number(item.addOnPrice || 0).toFixed(2)}
                            </span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                )}

                {activeTab === 'extra' && extraItems.length > 0 && (
                  <div className="optionSection">
                    {extraItems.map((item, index) => {
                      const key = getItemKey(item, index);

                      return (
                        <div key={key} className="optionItem">
                          <input
                            id={`extra-${key}`}
                            type="checkbox"
                            checked={selectedExtra.includes(key)}
                            onChange={() => toggleSelection(key, 'extra')}
                          />
                          <label htmlFor={`extra-${key}`}>
                            <span>{item.name}</span>
                            <span>
                              +RM {Number(item.addOnPrice || 0).toFixed(2)}
                            </span>
                          </label>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            <p className="no-requests">No additional options available.</p>
          )}

          <div className="food-note-section">
            <label>Note for kitchen</label>
            <textarea
              placeholder="e.g. No onion, less spicy..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={200}
            />
            <div className="note-counter">{note.length}/200</div>
          </div>

          <div className="button-container">
            <button
              type="button"
              className="add-btn"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
            >
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button type="button" className="close-action-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default connect(null, { addToCart })(FoodDetails);
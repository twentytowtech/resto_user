import React, { useState } from 'react';
import { connect } from 'react-redux';
import { addToCart } from '../actions/actions';
import './foodDetails.scss';

const getOptionItems = (request) => {
  if (Array.isArray(request)) return request;
  return request?.items || [];
};

const getItemKey = (item, index) => item._id || item.id || item.name || index;

const getSelectedKeys = (options, selectedItems = []) => {
  const selectedMap = new Set(
    selectedItems.map((item) =>
      String(item?._id || item?.id || `${item?.name || ''}-${Number(item?.addOnPrice || 0)}`)
    )
  );

  return options
    .map((item, index) => {
      const identifiers = [
        item?._id,
        item?.id,
        `${item?.name || ''}-${Number(item?.addOnPrice || 0)}`,
      ].map((value) => String(value || ''));

      return identifiers.some((value) => selectedMap.has(value))
        ? getItemKey(item, index)
        : null;
    })
    .filter((key) => key !== null);
};

const FoodDetails = ({ food, addToCart, onClose, editMode = false, onUpdateCart }) => {
  const addons = food.availableAddons || food.originalAddons || food.addons || [];
  const specialRequestConfig =
    food.availableSpecialRequest || food.originalSpecialRequest || food.specialRequest || {};
  const extraItems = food.availableExtraRequest || food.originalExtraRequest || food.extraRequest || [];
  const specialItems = getOptionItems(specialRequestConfig);
  const selectedAddonItems = editMode ? food.addons || [] : [];
  const selectedSpecialItems = editMode ? getOptionItems(food.specialRequest) : [];
  const selectedExtraItems = editMode ? food.extraRequest || [] : [];

  const [selectedAddons, setSelectedAddons] = useState(() =>
    getSelectedKeys(addons, selectedAddonItems)
  );
  const [selectedSpecial, setSelectedSpecial] = useState(() =>
    getSelectedKeys(specialItems, selectedSpecialItems)
  );
  const [selectedExtra, setSelectedExtra] = useState(() =>
    getSelectedKeys(extraItems, selectedExtraItems)
  );
  const [activeTab, setActiveTab] = useState('addons');
  const [takeaway, setTakeaway] = useState(editMode && food.takeawayEnabled === true && food.takeaway === true);
  const takeawayCharge = food.takeawayEnabled === true ? Number(food.takeawayCharge || 0) : 0;
  const [note, setNote] = useState(editMode ? food.note || '' : '');
  const [quantity, setQuantity] = useState(Math.max(1, Number(food.quantity || 1)));

  const toggleSelection = (key, category) => {
    if (category === 'addons') {
      setSelectedAddons((prev) =>
        prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
      );
    }

    if (category === 'special') {
      if (specialRequestConfig?.multiSelect) {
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

  const finalPrice = Number(food.price || 0) + calculateExtraTotal() + (takeaway ? takeawayCharge : 0);
  const totalPrice = finalPrice * quantity;
  const isOutOfStock = food.inStock === false;

  const updateQuantity = (value) => {
    const nextQuantity = Math.max(1, Number(value) || 1);
    setQuantity(nextQuantity);
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    const cartItem = {
      ...food,
      note: note.trim(),
      takeaway,
      availableAddons: addons,
      availableSpecialRequest: specialRequestConfig,
      availableExtraRequest: extraItems,
      addons: addons.filter((item, index) =>
        selectedAddons.includes(getItemKey(item, index))
      ),
      specialRequest: specialItems.filter((item, index) =>
        selectedSpecial.includes(getItemKey(item, index))
      ),
      extraRequest: extraItems.filter((item, index) =>
        selectedExtra.includes(getItemKey(item, index))
      ),
      quantity,
      finalPrice,
    };

    if (editMode && onUpdateCart) {
      onUpdateCart(cartItem);
    } else {
      addToCart(cartItem);
    }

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
                Total: RM {Number(totalPrice).toFixed(2)}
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
                              specialRequestConfig?.multiSelect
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

          <div className="quantity-section">
            <label htmlFor="food-quantity">Quantity</label>
            <div className="quantity-control">
              <button
                type="button"
                onClick={() => updateQuantity(quantity - 1)}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                -
              </button>
              <input
                id="food-quantity"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => updateQuantity(e.target.value)}
                onBlur={(e) => updateQuantity(e.target.value)}
              />
              <button
                type="button"
                onClick={() => updateQuantity(quantity + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>
          {food.takeawayEnabled === true && (
            <label className={`takeaway-option${takeaway ? ' selected' : ''}`}>
              <input
                type="checkbox"
                checked={takeaway}
                onChange={(e) => setTakeaway(e.target.checked)}
              />
              <span className="takeaway-label">Takeaway<small>Charge per item</small></span>
              <span className="takeaway-price">+RM {takeawayCharge.toFixed(2)}</span>
            </label>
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
              {isOutOfStock ? 'Out of Stock' : editMode ? 'Update Cart' : 'Add to Cart'}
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
import React from 'react';
import './Receipt.scss';

const Receipt = ({ orderData, onClose }) => {
  const { createdOrders, message, tableNo } = orderData;
  if (!createdOrders || createdOrders.length === 0) return null;

  // Get the first order data
  const firstOrder = createdOrders[0];
  const merchant = firstOrder?.merchantId || {};
  const tableInfo = firstOrder?.tableId || {};
  
  // Merchant details - only show necessary fields
  const merchantName = merchant?.name || merchant?.username || 'RESTAURANT NAME';
  const merchantAddress = merchant?.address || '';
  const merchantPhone = merchant?.phone || '';
  const merchantEmail = merchant?.email || '';
  const registrationNo = merchant?.ssmno || '';
  const sstId = merchant?.sstid || '';

  // Combine all foods into one list
  const allItems = createdOrders.flatMap(order => 
    order.foods.map(food => ({
      ...food,
      merchantId: order.merchantId,
      table: order.tableId,
      createdAt: order.createdAt
    }))
  );

  // Calculate totals
  const totalGrand = createdOrders.reduce((sum, order) => sum + (order.grandTotal || 0), 0);
  const paymentMethod = firstOrder?.payment || 'cash';
  const tableNumber = tableNo || tableInfo?.tableno || 'N/A';
  const orderStatus = firstOrder?.status || 'pending';

  // Format date
  const orderDate = new Date(firstOrder?.createdAt).toLocaleString('en-GB', {
    timeZone: 'Asia/Kuala_Lumpur',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  return (
    <div className="receipt-container">
      {/* Merchant Header */}
      <div className="receipt-merchant-header">
        <h2 className="merchant-name">{merchantName}</h2>
        {registrationNo && <p className="merchant-reg">REG NO: {registrationNo}</p>}
        {sstId && <p className="merchant-sst">SST ID: {sstId}</p>}
        {merchantAddress && <p className="merchant-address">{merchantAddress}</p>}
        {merchantPhone && <p className="merchant-contact">Tel: {merchantPhone}</p>}
        {merchantEmail && <p className="merchant-email">{merchantEmail}</p>}
      </div>

      <div className="receipt-divider">----------------------------------------</div>

      {/* Order Info */}
      <div className="receipt-order-info">
        <div className="info-row">
          <span>Invoice No:</span>
          <span>{firstOrder?.invoiceNo || '-'}</span>
        </div>
        <div className="info-row">
          <span>Order No:</span>
          <span>{firstOrder?.orderNo || '-'}</span>
        </div>
        <div className="info-row">
          <span>Table:</span>
          <span>{tableNumber}</span>
        </div>
        <div className="info-row">
          <span>Date:</span>
          <span>{orderDate}</span>
        </div>
        <div className="info-row">
          <span>Payment:</span>
          <span>{paymentMethod.toUpperCase()}</span>
        </div>
        <div className="info-row">
          <span>Status:</span>
          <span>{orderStatus.toUpperCase()}</span>
        </div>
      </div>

      <div className="receipt-divider">---------------------------------------------</div>

      {/* Items Header */}
      <div className="receipt-items-header">
        <span className="item-name">Item</span>
        <span className="item-qty">Qty</span>
        <span className="item-price">Price (RM)</span>
      </div>

      <div className="receipt-divider">---------------------------------------------</div>
    
      {/* Items List */}
      <div className="receipt-items">
        {allItems.map((item, idx) => {
          // Calculate item total with addons
          let itemTotal = (item.price || 0) * (item.quantity || 1);
          
          // Check for addons in different formats
          const addons = [
            ...(item.addons || []).filter(a => a?.status !== 'canceled'),
            ...(item.specialRequest || []).filter(s => s?.status !== 'canceled'),
            ...(item.extraRequest || []).filter(e => e?.status !== 'canceled')
          ];
          
          const addonsTotal = addons.reduce((sum, addon) => {
            const addonPrice = addon.addOnPrice || addon.price || 0;
            return sum + (addonPrice * (item.quantity || 1));
          }, 0);
          
          const takeawayTotal = item.takeaway ? Number(item.takeawayCharge || 0) * (item.quantity || 1) : 0;
          const finalItemTotal = itemTotal + addonsTotal + takeawayTotal;

          return (
            <div key={idx} className="receipt-item">
              <div className="receipt-item-details">
                <span className="receipt-item-name">
                  {item.title}
                </span>
                <span className="receipt-item-qty">
                  {item.quantity}
                </span>
                <span className="receipt-item-price">
                  {finalItemTotal.toFixed(2)}
                </span>
              </div>
              
              {/* Addons */}
              {addons.length > 0 && (
                <div className="receipt-item-addons">
                  {addons.map((addon, i) => (
                    <div key={i} className="addon">
                      &nbsp;&nbsp;+ {addon.name || addon.title}
                      {addon.addOnPrice > 0 && ` (RM ${(addon.addOnPrice * (item.quantity || 1)).toFixed(2)})`}
                    </div>
                  ))}
                </div>
              )}
              
              {item.takeaway && (
                <div className="receipt-item-addons">
                  Takeaway (+RM {takeawayTotal.toFixed(2)})
                </div>
              )}
              {/* Special notes */}
              {item.note && (
                <div className="receipt-item-note">
                  &nbsp;&nbsp;* Note: {item.note}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="receipt-divider">_____________________________________________</div>



      {/* Footer */}
      <div className="receipt-footer">  
        <p>Thank you for visiting us!</p>
        <p>Please come again!</p>
        <button onClick={onClose} className="close-receipt-btn">Close</button>
      </div>
    </div>
  );
};

export default Receipt;
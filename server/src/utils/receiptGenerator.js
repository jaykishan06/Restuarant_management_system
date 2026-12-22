/**
 * Calculates item totals, taxes (CGST/SGST), and grand total
 */
const calculateOrderTotals = (items = [], discount = { type: 'percentage', value: 0 }, cgstRate = 2.5, sgstRate = 2.5) => {
  const subtotal = items.reduce((acc, item) => {
    const itemTotal = Number(item.price) * Number(item.quantity);
    const addOnsTotal = (item.selectedAddOns || []).reduce(
      (addOnAcc, addOn) => addOnAcc + Number(addOn.price) * Number(item.quantity),
      0
    );
    return acc + itemTotal + addOnsTotal;
  }, 0);

  let discountAmount = 0;
  if (discount.type === 'percentage') {
    discountAmount = (subtotal * Math.min(Math.max(Number(discount.value) || 0, 0), 100)) / 100;
  } else if (discount.type === 'flat') {
    discountAmount = Math.min(Number(discount.value) || 0, subtotal);
  }

  const taxableAmount = Math.max(subtotal - discountAmount, 0);

  const cgstAmount = Number(((taxableAmount * cgstRate) / 100).toFixed(2));
  const sgstAmount = Number(((taxableAmount * sgstRate) / 100).toFixed(2));
  const totalTax = Number((cgstAmount + sgstAmount).toFixed(2));

  const grandTotal = Math.round((taxableAmount + totalTax) * 100) / 100;

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    discountAmount: Math.round(discountAmount * 100) / 100,
    taxableAmount,
    cgstAmount,
    sgstAmount,
    totalTax,
    grandTotal,
  };
};

/**
 * Formats order data into standard 80mm thermal receipt payload
 */
const generateReceiptPayload = (order, settings) => {
  return {
    restaurant: {
      name: settings?.restaurantName || 'Royal Feast RMS',
      address: settings?.address || '42 Culinary Boulevard',
      phone: settings?.phone || '+91 98765 43210',
      gstin: settings?.gstin || '27AABCU9603R1ZX',
      currency: settings?.currency || '₹',
    },
    order: {
      orderNumber: order.orderNumber,
      orderType: order.orderType,
      tableNumber: order.table ? (order.table.tableNumber || order.table) : 'N/A',
      waiterName: order.waiter ? (order.waiter.name || 'Staff') : 'Self',
      createdAt: order.createdAt,
      items: order.items.map((it) => ({
        name: it.name,
        quantity: it.quantity,
        price: it.price,
        total: it.price * it.quantity,
        spiceLevel: it.spiceLevel,
        kitchenNotes: it.kitchenNotes,
      })),
      subtotal: order.subtotal,
      discount: order.discount,
      taxes: order.taxes,
      grandTotal: order.grandTotal,
      payment: order.payment,
    },
    footer: settings?.receiptFooter || 'Thank you for dining with us!',
  };
};

module.exports = { calculateOrderTotals, generateReceiptPayload };

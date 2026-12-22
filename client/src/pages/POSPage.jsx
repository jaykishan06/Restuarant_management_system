import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import CategoryBar from '../components/pos/CategoryBar';
import MenuItemCard from '../components/pos/MenuItemCard';
import ItemCustomizationModal from '../components/pos/ItemCustomizationModal';
import CartSidebar from '../components/pos/CartSidebar';
import SplitBillModal from '../components/pos/SplitBillModal';
import ReceiptModal from '../components/pos/ReceiptModal';
import { useSocket } from '../context/SocketContext';
import api from '../api/axiosInstance';

const POSPage = () => {
  const [searchParams] = useSearchParams();
  const initialTableId = searchParams.get('tableId');

  // Categories & Menu
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [tables, setTables] = useState([]);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDietary, setSelectedDietary] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart / Active Order
  const [orderMode, setOrderMode] = useState('Dine-In');
  const [selectedTableId, setSelectedTableId] = useState(initialTableId || '');
  const [cartItems, setCartItems] = useState([]);
  const [discount, setDiscount] = useState({ type: 'percentage', value: 0 });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modals
  const [customizingItem, setCustomizingItem] = useState(null);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isSplitBillOpen, setIsSplitBillOpen] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  const { socket } = useSocket();

  // Load initial data
  useEffect(() => {
    const loadPOSData = async () => {
      try {
        const [catRes, menuRes, tableRes] = await Promise.all([
          api.get('/categories'),
          api.get('/menu'),
          api.get('/tables'),
        ]);

        if (catRes.data.success) setCategories(catRes.data.categories);
        if (menuRes.data.success) setMenuItems(menuRes.data.items);
        if (tableRes.data.success) setTables(tableRes.data.tables);

        // If tableId passed in URL, set default
        if (initialTableId) {
          setSelectedTableId(initialTableId);
          setOrderMode('Dine-In');
        }
      } catch (err) {
        console.error('Error loading POS catalog:', err);
      }
    };

    loadPOSData();
  }, [initialTableId]);

  // Real-time socket listener for Out-of-Stock (86) updates
  useEffect(() => {
    if (!socket) return;

    socket.on('item_availability_updated', (data) => {
      setMenuItems((prev) =>
        prev.map((item) =>
          item._id === data.menuItemId ? { ...item, isAvailable: data.isAvailable } : item
        )
      );
    });

    return () => {
      socket.off('item_availability_updated');
    };
  }, [socket]);

  // Handle dish card click -> open customize modal
  const handleSelectItem = (item) => {
    setCustomizingItem(item);
    setIsCustomizeOpen(true);
  };

  // Add customized item to cart
  const handleAddToCart = (customizedItem) => {
    setCartItems((prev) => {
      // Check if identical item with same spice, add-ons and notes already exists
      const existingIdx = prev.findIndex(
        (it) =>
          it.menuItem === customizedItem.menuItem &&
          it.spiceLevel === customizedItem.spiceLevel &&
          it.kitchenNotes === customizedItem.kitchenNotes &&
          JSON.stringify(it.selectedAddOns) === JSON.stringify(customizedItem.selectedAddOns)
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += customizedItem.quantity;
        return updated;
      }
      return [...prev, customizedItem];
    });
  };

  const handleUpdateQuantity = (index, delta) => {
    setCartItems((prev) => {
      const updated = [...prev];
      const newQty = updated[index].quantity + delta;
      if (newQty <= 0) {
        return updated.filter((_, i) => i !== index);
      }
      updated[index].quantity = newQty;
      return updated;
    });
  };

  const handleRemoveItem = (index) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  };

  // 1. Send Order to Kitchen (KDS)
  const handleSendToKitchen = async () => {
    if (orderMode === 'Dine-In' && !selectedTableId) {
      alert('Please choose a table for Dine-In orders');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        orderType: orderMode,
        tableId: orderMode === 'Dine-In' ? selectedTableId : null,
        items: cartItems.map((it) => ({
          menuItem: it.menuItem,
          quantity: it.quantity,
          spiceLevel: it.spiceLevel,
          selectedAddOns: it.selectedAddOns,
          kitchenNotes: it.kitchenNotes,
        })),
        discount,
      };

      const res = await api.post('/orders', payload);
      if (res.data.success) {
        alert(`Order #${res.data.order?.orderNumber} sent directly to the Kitchen KDS!`);
        setCartItems([]);
        setDiscount({ type: 'percentage', value: 0 });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting order');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Direct Checkout & Settle
  const handleCheckout = async (paymentMethod = 'UPI', splitDetails = null) => {
    if (orderMode === 'Dine-In' && !selectedTableId) {
      alert('Please choose a table for Dine-In orders');
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Create Order
      const orderPayload = {
        orderType: orderMode,
        tableId: orderMode === 'Dine-In' ? selectedTableId : null,
        items: cartItems.map((it) => ({
          menuItem: it.menuItem,
          quantity: it.quantity,
          spiceLevel: it.spiceLevel,
          selectedAddOns: it.selectedAddOns,
          kitchenNotes: it.kitchenNotes,
        })),
        discount,
      };

      const createRes = await api.post('/orders', orderPayload);
      const createdOrder = createRes.data.order;

      // 2. Settle & Checkout Order
      const checkoutRes = await api.post(`/orders/${createdOrder._id}/checkout`, {
        paymentMethod: splitDetails ? 'Split' : paymentMethod,
        splitDetails: splitDetails || [],
        discount,
      });

      if (checkoutRes.data.success) {
        setReceiptData(checkoutRes.data.receipt);
        setIsReceiptOpen(true);
        setCartItems([]);
        setDiscount({ type: 'percentage', value: 0 });
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error processing checkout');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter Menu Items
  const filteredMenuItems = menuItems.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      item.category?._id === selectedCategory ||
      item.category === selectedCategory;

    const matchesDietary =
      selectedDietary === 'All' || item.dietaryType === selectedDietary;

    const matchesSearch =
      searchQuery === '' ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesDietary && matchesSearch;
  });

  return (
    <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden bg-pos-950">
      {/* LEFT: Menu Browsing & Filtering */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden p-3 md:p-4">
        {/* Category & Search Filter Bar */}
        <CategoryBar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          selectedDietary={selectedDietary}
          onSelectDietary={setSelectedDietary}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Menu Grid */}
        <div className="flex-1 overflow-y-auto mt-4 pr-1">
          {filteredMenuItems.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-xs">
              No dishes found matching your selection.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 pb-6">
              {filteredMenuItems.map((item) => (
                <MenuItemCard key={item._id} item={item} onSelect={handleSelectItem} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: Active Cart / Order Sidebar */}
      <CartSidebar
        orderMode={orderMode}
        onOrderModeChange={setOrderMode}
        tables={tables}
        selectedTableId={selectedTableId}
        onTableChange={setSelectedTableId}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
        discount={discount}
        onDiscountChange={setDiscount}
        onSendToKitchen={handleSendToKitchen}
        onOpenSplitBill={() => setIsSplitBillOpen(true)}
        onCheckout={() => handleCheckout('UPI')}
        isSubmitting={isSubmitting}
      />

      {/* Item Customization Modal */}
      <ItemCustomizationModal
        item={customizingItem}
        isOpen={isCustomizeOpen}
        onClose={() => setIsCustomizeOpen(false)}
        onAddToCart={handleAddToCart}
      />

      {/* Split Bill Modal */}
      <SplitBillModal
        grandTotal={
          cartItems.reduce((acc, it) => acc + it.price * it.quantity, 0) * 1.05
        }
        isOpen={isSplitBillOpen}
        onClose={() => setIsSplitBillOpen(false)}
        onConfirmSplit={(shares) => handleCheckout('Split', shares)}
      />

      {/* 80mm Thermal Receipt Preview Modal */}
      <ReceiptModal
        receipt={receiptData}
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
      />
    </div>
  );
};

export default POSPage;

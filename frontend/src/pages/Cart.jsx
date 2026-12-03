import React, { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import { assets } from "../assets/assets";
import CartTotal from "../components/CartTotal";
import ConfirmModal from "../components/ConfirmModal";

const Cart = () => {
  const { products, currency, cartItems, updateQuantity, navigate } =
    useContext(ShopContext);

  const [cartData, setCartData] = useState([]);
  // Item waiting for the user to confirm removal
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    if (products.length > 0) {
      const tempData = [];
      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            tempData.push({
              _id: items,
              size: item,
              quantity: cartItems[items][item],
            });
          }
        }
      }
      setCartData(tempData);
    }
  }, [cartItems, products]);

  // Group the size lines by product, so each product shows once
  const groupedItems = cartData.reduce((groups, item) => {
    if (!groups[item._id]) groups[item._id] = [];
    groups[item._id].push(item);
    return groups;
  }, {});

  const handleIncrement = (item) => {
    updateQuantity(item._id, item.size, item.quantity + 1);
  };

  const handleDecrement = (item) => {
    // Quantity can't go to zero or below; removing an item is done via the delete button
    if (item.quantity <= 1) {
      toast.error("Quantity can't be zero or less than it", {
        toastId: `min-qty-${item._id}-${item.size}`,
      });
      return;
    }
    updateQuantity(item._id, item.size, item.quantity - 1);
  };

  const handleCheckout = () => {
    if (cartData.length === 0) {
      toast.error("Please select at least 1 product", {
        toastId: "empty-cart-checkout",
      });
      return;
    }
    navigate("/place-order");
  };

  const handleDelete = (item, productName) => {
    setPendingDelete({ item, productName });
  };

  const confirmDelete = () => {
    if (pendingDelete) {
      const { item } = pendingDelete;
      updateQuantity(item._id, item.size, 0);
    }
    setPendingDelete(null);
  };

  return (
    <div className="border-t border-gray-200 pt-14">
      <div className="text-2xl mb-3">
        <Title text1={"YOUR"} text2={"CART"} />
      </div>
      <div>
        {Object.entries(groupedItems).map(([productId, sizeItems]) => {
          const productData = products.find(
            (product) => product._id === productId,
          );
          if (!productData) return null;

          const productTotal = sizeItems.reduce(
            (sum, item) => sum + productData.price * item.quantity,
            0,
          );

          return (
            <div
              key={productId}
              className="py-4 border-t border-b border-gray-200 text-gray-700 flex flex-col sm:flex-row gap-4 sm:gap-8"
            >
              {/* Product details (shown once per product) */}
              <div className="flex items-start gap-6 sm:w-1/2">
                <img
                  src={productData.image[0]}
                  alt=""
                  className="w-16 sm:w-20"
                />
                <div>
                  <p className="text-xs sm:text-lg font-medium">
                    {productData.name}
                  </p>
                  <p className="mt-2">
                    {currency}
                    {productData.price} each
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    Product total: {currency}
                    {productTotal}
                  </p>
                </div>
              </div>

              {/* Every selected size with its own quantity and delete */}
              <div className="flex-1 flex flex-col gap-3">
                {sizeItems.map((item) => {
                  const isMinQuantity = item.quantity <= 1;
                  return (
                    <div
                      key={item.size}
                      className="grid grid-cols-[auto_1fr_auto] items-center gap-4"
                    >
                      <p className="px-2 sm:px-3 sm:py-1 border border-gray-200 bg-slate-50 w-fit">
                        {item.size}
                      </p>

                      <div className="flex items-center gap-1 sm:gap-2 justify-center">
                        {/* aria-disabled (not disabled) so the click still fires and shows the toast */}
                        <button
                          type="button"
                          onClick={() => handleDecrement(item)}
                          aria-disabled={isMinQuantity}
                          aria-label="Decrease quantity"
                          className={`w-7 h-7 flex items-center justify-center border border-gray-200 bg-white ${
                            isMinQuantity
                              ? "opacity-40 cursor-not-allowed"
                              : "hover:bg-gray-100 cursor-pointer"
                          }`}
                        >
                          -
                        </button>
                        <input
                          type="text"
                          value={item.quantity}
                          disabled
                          readOnly
                          className="w-10 sm:w-12 text-center border border-gray-200 px-1 py-1 bg-gray-50 text-gray-700 disabled:cursor-not-allowed"
                        />
                        <button
                          type="button"
                          onClick={() => handleIncrement(item)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center border border-gray-200 bg-white hover:bg-gray-100 cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      <img
                        onClick={() => handleDelete(item, productData.name)}
                        className="w-4 sm:w-5 cursor-pointer justify-self-end"
                        src={assets.bin_icon}
                        alt="Remove size"
                        title="Remove this size"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-end my-20">
        <div className="w-full sm:w-[450px]">
          <CartTotal />
          <div className="w-full text-end">
            <button
              onClick={handleCheckout}
              className="bg-black text-white text-sm my-8 px-8 py-3 cursor-pointer"
            >
              PROCEED TO CHECKOUT
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={pendingDelete !== null}
        title="Remove item?"
        message={
          pendingDelete
            ? `"${pendingDelete.productName}" (Size: ${pendingDelete.item.size}) will be removed from your cart.`
            : ""
        }
        confirmText="Yes, remove"
        cancelText="Keep item"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};

export default Cart;

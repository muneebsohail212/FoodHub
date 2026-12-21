// Pure business rules (no database) so they can be unit-tested in CI
const FREE_DELIVERY_OVER = 1500;
const DELIVERY_FEE = 100;

function deliveryFee(subtotal) {
  return subtotal >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
}

// Returns an error message string, or null when the order details are valid
function validateOrder({ customer, phone, address, items }) {
  if (!(customer || "").trim()) return "Please enter your name.";
  if ((phone || "").trim().length < 7) return "Please enter a valid phone number.";
  if ((address || "").trim().length < 5) return "Please enter your delivery address.";
  if (!Array.isArray(items) || !items.length) return "Your cart is empty.";
  return null;
}

module.exports = { FREE_DELIVERY_OVER, DELIVERY_FEE, deliveryFee, validateOrder };

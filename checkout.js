import { auth, db } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
const list = document.getElementById("checkout-items"), form = document.getElementById("checkout-form"), message = document.getElementById("checkout-message"), placeButton = document.getElementById("place-order");
let currentUser = null, orderItems = [];
function readItems() {
  const home = JSON.parse(localStorage.getItem("farmfresh-home-cart-items") || "[]");
  const category = JSON.parse(localStorage.getItem("farmfresh-category-cart") || "[]");
  return [...home, ...category].filter((item) => item && item.name && Number(item.price) > 0 && Number(item.quantity) > 0);
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]); }
function renderOrder() {
  orderItems = readItems();
  if (!orderItems.length) { list.innerHTML = '<div class="empty-cart"><span>🧺</span><h2>Your basket is empty</h2><p>Add a few fresh picks before checkout.</p><a class="secondary-button" href="index.html#categories">Browse categories</a></div>'; form.hidden = true; return; }
  list.innerHTML = orderItems.map((item) => `<article class="checkout-item"><img src="${item.image || ""}" alt=""><div><b>${escapeHtml(item.name)}</b><small>${escapeHtml(item.kind || item.category || "")} · Qty ${Number(item.quantity)}</small></div><strong>₹${Number(item.price) * Number(item.quantity)}</strong></article>`).join("");
  const subtotal = orderItems.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0), delivery = subtotal >= 499 ? 0 : 35;
  document.getElementById("subtotal").textContent = `₹${subtotal}`; document.getElementById("delivery").textContent = delivery ? `₹${delivery}` : "Free"; document.getElementById("grand-total").textContent = `₹${subtotal + delivery}`;
}
function setMessage(text, error = false) { message.textContent = text; message.className = `form-message${error ? " error" : ""}`; }
renderOrder();
onAuthStateChanged(auth, (user) => {
  if (!user) { window.location.replace(`login.html?redirect=${encodeURIComponent("checkout.html")}`); return; }
  currentUser = user; document.getElementById("customer-name").value = user.displayName || ""; document.getElementById("customer-email").value = user.email || ""; if (!form.elements.fullName.value) form.elements.fullName.value = user.displayName || "";
});
form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) { window.location.replace("login.html?redirect=checkout.html"); return; }
  if (!orderItems.length) return setMessage("Your basket is empty.", true);
  placeButton.disabled = true; setMessage("Saving your order…");
  const subtotal = orderItems.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0), deliveryCharge = subtotal >= 499 ? 0 : 35;
  const address = {fullName:form.elements.fullName.value.trim(),phone:form.elements.phone.value.trim(),line1:form.elements.address.value.trim(),city:form.elements.city.value.trim(),postalCode:form.elements.postalCode.value.trim()};
  try {
    const order = await addDoc(collection(db, "orders"), {
      userId:currentUser.uid, customerName:currentUser.displayName || address.fullName, email:currentUser.email,
      items:orderItems.map(({id,name,kind,category,price,quantity})=>({id:id||name,name,kind:kind||category||"",unitPrice:Number(price),quantity:Number(quantity)})),
      shippingAddress:address, paymentMethod:"Cash on delivery", subtotal, deliveryCharge, total:subtotal+deliveryCharge, status:"received", createdAt:serverTimestamp()
    });
    for (const key of ["farmfresh-home-basket","farmfresh-home-cart-items","farmfresh-basket","farmfresh-category-cart"]) localStorage.removeItem(key);
    document.getElementById("checkout-success").hidden = false; document.getElementById("checkout-success-id").textContent = order.id; document.getElementById("checkout-panel").hidden = true;
  } catch (error) {
    console.error("Order write failed:", error);
    setMessage(error.code === "permission-denied" ? "Firestore blocked the order. Publish the provided firestore.rules and try again." : (error.message || "Could not save the order. Please try again."), true);
    placeButton.disabled = false;
  }
});

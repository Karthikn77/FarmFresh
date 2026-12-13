import { auth, db } from "./firebase.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { doc, serverTimestamp, setDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
const signupForm = document.getElementById("signup-form");
const loginForm = document.getElementById("login-form");
const status = document.getElementById("auth-message");
const submitButtons = document.querySelectorAll(".auth-submit");
function showMessage(message, isError = false) { if (!status) return; status.textContent = message; status.className = `form-message${isError ? " error" : ""}`; }
function destination() { const requested = new URLSearchParams(location.search).get("redirect"); return ["checkout.html", "index.html"].includes(requested) ? requested : "index.html"; }
function firebaseMessage(error) {
  const messages = {"auth/email-already-in-use":"An account already uses this email. Try logging in.","auth/invalid-email":"Enter a valid email address.","auth/weak-password":"Choose a stronger password with at least 6 characters.","auth/invalid-credential":"The email or password is incorrect.","auth/network-request-failed":"Network error. Check your connection and try again.","permission-denied":"Firestore denied this request. Check that you published firestore.rules."};
  return messages[error.code] || error.message || "Something went wrong. Please try again.";
}
signupForm?.addEventListener("submit", async (event) => {
  event.preventDefault(); const name = signupForm.elements.name.value.trim(), email = signupForm.elements.email.value.trim(), password = signupForm.elements.password.value;
  if (name.length < 2) return showMessage("Enter your name (at least 2 characters).", true);
  if (password.length < 6) return showMessage("Use a password with at least 6 characters.", true);
  submitButtons.forEach((button) => button.disabled = true); showMessage("Creating your account…");
  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    await setDoc(doc(db, "users", credential.user.uid), {uid: credential.user.uid, name, email: credential.user.email, createdAt: serverTimestamp()});
    window.location.replace(destination());
  } catch (error) { showMessage(firebaseMessage(error), true); }
  finally { submitButtons.forEach((button) => button.disabled = false); }
});
loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault(); submitButtons.forEach((button) => button.disabled = true); showMessage("Signing you in…");
  try { await signInWithEmailAndPassword(auth, loginForm.elements.email.value.trim(), loginForm.elements.password.value); window.location.replace(destination()); }
  catch (error) { showMessage(firebaseMessage(error), true); }
  finally { submitButtons.forEach((button) => button.disabled = false); }
});

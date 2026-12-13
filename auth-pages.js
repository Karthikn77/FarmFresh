import { auth } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.4.0/firebase-auth.js";

const signupForm = document.getElementById("signup-form");
const loginForm = document.getElementById("login-form");
const message = document.getElementById("auth-message");

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}

signupForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = signupForm.elements.email.value.trim();
  const password = signupForm.elements.password.value;
  const button = signupForm.querySelector('button[type="submit"]');

  button.disabled = true;
  showMessage("Creating your account…");

  try {
    await createUserWithEmailAndPassword(auth, email, password);
    window.location.assign("index.html");
  } catch (error) {
    showMessage(error.message, true);
    button.disabled = false;
  }
});

loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = loginForm.elements.email.value.trim();
  const password = loginForm.elements.password.value;
  const button = loginForm.querySelector('button[type="submit"]');

  button.disabled = true;
  showMessage("Signing in…");

  try {
    await signInWithEmailAndPassword(auth, email, password);
    window.location.assign("index.html");
  } catch (error) {
    showMessage(error.message, true);
    button.disabled = false;
  }
});

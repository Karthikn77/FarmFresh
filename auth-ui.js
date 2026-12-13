import { auth } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
const loginLink = document.getElementById("auth-link");
const loginLabel = document.getElementById("auth-label");
const logoutButton = document.getElementById("auth-logout");
const signupLink = document.getElementById("auth-signup-link");
onAuthStateChanged(auth, (user) => {
  if (!loginLink || !loginLabel) return;
  if (user) {
    const name = user.displayName || user.email?.split("@")[0] || "Account";
    loginLabel.textContent = `Hi, ${name}`;
    loginLink.href = "index.html";
    loginLink.setAttribute("aria-label", `Signed in as ${name}`);
    if (logoutButton) logoutButton.hidden = false;
    if (signupLink) signupLink.hidden = true;
  } else {
    loginLabel.textContent = "Log in / Sign up";
    loginLink.href = "login.html";
    loginLink.setAttribute("aria-label", "Log in or create an account");
    if (logoutButton) logoutButton.hidden = true;
    if (signupLink) signupLink.hidden = false;
  }
});
logoutButton?.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});

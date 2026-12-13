# Firebase setup for Farm Fresh

The site uses the Firebase modular Web SDK from Google's CDN. It stays a static HTML/CSS/JavaScript site and works on GitHub Pages after the Firebase values and rules are configured.

## 1. Add your Firebase web app configuration

Open `firebase-config.js` and replace all `REPLACE_WITH_...` values with the Web app config shown in Firebase Console → Project settings → Your apps. Keep the quotes and commas. The config includes the Firebase API key, which is a public client identifier; access to Firestore is controlled by `firestore.rules`.

## 2. Enable the website domain for Authentication

In Firebase Console → Authentication → Settings → Authorized domains, add the domain used by GitHub Pages (for example, `your-account.github.io`) and any custom domain. Email/Password sign-in must be enabled under Authentication → Sign-in method.

## 3. Publish the Firestore rules

Open `firestore.rules`, copy its contents into Firebase Console → Firestore Database → Rules, then publish the rules. The rules let each signed-in user create and read only their own orders and user profile document.

## 4. Publish the files together

Copy every new and modified file listed in the project handoff into the same published directory as `index.html`, then commit and push the changes to the branch/folder used by GitHub Pages. Open the site over its GitHub Pages HTTPS URL; browser module imports generally do not work when opening the files directly with `file://`.

## 5. How registration and orders work

- Sign up creates a Firebase Authentication account, sets the display name, and writes `users/{uid}` in Firestore.
- Login uses Firebase Email/Password Authentication.
- The header shows the signed-in name and offers Log out.
- Checkout redirects signed-out visitors to Login and returns them to checkout afterwards.
- A successful checkout creates a document in the top-level `orders` collection. Firestore creates that collection automatically on the first order; it is not necessary to create an empty collection in advance.
- This demo checkout records Cash on delivery orders only. It does not process UPI or card payments.

## Production note

This static client sends the displayed product prices with each order. Firestore rules verify user ownership and basic order consistency, but a browser can be modified by its user. Before accepting real payments or fulfilling orders commercially, move authoritative product prices and order-total validation into a trusted server or Cloud Function.

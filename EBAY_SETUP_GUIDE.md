# eBay API Setup Guide

This guide will walk you through the process of getting an **eBay User Access Token** (OAuth) so you can use the "Post to eBay" feature in MarketGenie.

Because MarketGenie posts listings *on your behalf*, it requires a **User Token** (Authorization Code grant), not just a generic Application Token.

---

## Phase 1: Create Accounts

### 1. Create a Developer Account
1. Go to [developer.ebay.com](https://developer.ebay.com/).
2. Click **Sign In / Join** and create a free developer account.
3. Log in to the dashboard.

### 2. Create a Sandbox "Test" User (Crucial!)
*The Developer account cannot buy/sell in the Sandbox. You need a separate "fake" user account for testing.*

1. In the Developer Portal top menu, go to **Tools & Support** > **Sandbox User Registration**.
2. Create a new Sandbox user.
   - **Save the Username and Password!** You will need to log in as this "fake" person later to authorize the app.

---

## Phase 2: Generate Application Keys

1. Go to your **[Hi, [Name] > Application Access Keys](https://developer.ebay.com/my/keys)** page.
2. You will see two environments: **Sandbox** (Testing) and **Production** (Real Life).
3. Under **Sandbox**, click **Create a Keyset**.
4. Enter a name (e.g., "MarketGenieTest").
5. You will now see your `App ID (Client ID)` and `Cert ID (Client Secret)`.

---

## Phase 3: Get the User Token

*eBay tokens expire every 2 hours. For this local app, you will generate a token manually via the portal and paste it into the Settings page.*

1. On your **Application Access Keys** page, look at the **Sandbox** keyset.
2. Click the link labeled **User Tokens** (next to the App ID).
3. Locate the section **"Get a Token from eBay via Your Application"**.
4. **Step 1: Add a Redirect URL**
   - If you haven't set one up, click "Add a Redirect URL".
   - For the "Your Auth Accepted URL", just enter `https://www.google.com` (We just need a valid URL to catch the success code manually, or let eBay handle it).
   - Click **Save**.
5. **Step 2: Select Environment**
   - Ensure "Sandbox" is selected.
6. **Step 3: Select Scopes (VERY IMPORTANT)**
   - You must check the box for **Inventory**.
   - Specifically, look for this exact string in the list or description:
     `https://api.ebay.com/oauth/api_scope/sell.inventory`
   - *If you don't select this, the app will give you a 401 Unauthorized error.*
7. **Step 4: Get the Token**
   - Click the **Get User Token** button.
   - A popup window will open taking you to the eBay Sandbox login page.
   - **LOGIN WITH YOUR SANDBOX TEST USER** (from Phase 1), *not* your Developer account.
   - Click **Agree** to grant access.
8. **Step 5: Copy the Token**
   - You will be returned to the Developer Portal.
   - A long string of text will appear in the box labeled **"User Access Token"**.
   - Copy this entire string.

---

## Phase 4: Configure MarketGenie

1. Open your local **MarketGenie** app (`http://localhost:5173`).
2. Go to **Settings** (Sidebar).
3. Ensure **Environment** is set to **Sandbox**.
4. Paste the long string into the **User Token (OAuth)** field.
5. Click **Save Changes**.

## Testing

1. Go to **New Listing**.
2. Upload an image and generate a listing.
3. Click **Post to eBay**.
4. If successful, you will see a green success message with a SKU.

---

## Common Issues

**"Invalid Access Token"**
- **Cause 1:** The token has expired. eBay User Tokens expire after **2 hours**. You must repeat Phase 3 to get a new one.
- **Cause 2:** You pasted the `App ID` instead of the `User Token`.
- **Cause 3:** You are in "Sandbox" mode in the app, but used a "Production" token (or vice versa).

**"Unauthorized / Missing Scope"**
- **Cause:** During Phase 3, Step 3, you did not check the box for `sell.inventory`. The token allows access, but not *selling* access.

**"CORS Error / Failed to Fetch"**
- **Cause:** Your local proxy server isn't running. Make sure you are running the app via `npm run dev`.

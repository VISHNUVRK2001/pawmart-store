# 🐾 PawMart - Premium Pet Store

![PawMart Logo](./src/assets/images/logo.jpg)

**PawMart** is a full-stack e-commerce platform designed for pet lovers. Built with **React** (Frontend) and **JSON Server** (Backend), it offers a seamless shopping experience for buying pets, tracking orders, and managing reviews.

---

## 🚀 Key Features

### 🛍️ User Experience
*   **Sign Up / Login:** Secure authentication with role-based access (User/Admin).
*   **Browse Pets:** Filter by categories, view details, and check stock availability.
*   **Add to Cart:** Real-time stock validation and toast notifications.
*   **Order Management:**
    *   Place orders with calculated totals.
    *   **Track Order Status:** Visual progress bar (Pending → Delivered).
    *   **Order History:** View past purchases and item breakdowns.
    *   **Cancel Order:** Instantly restores stock and removes order.
*   **Reviews:** Add, view, and delete reviews for purchased pets.
*   **Forgot Password:** Real OTP email verification using Nodemailer.

### 🛠️ Admin Dashboard
*   **Overview Stats:** Total Users, Pets, Orders, and Revenue.
*   **Pet Management:** Add new pets with images and stock details.
*   **Order Control:** Update order statuses (Accepted, Dispatched, Delivered) dynamically.
*   **User Management:** View registered users.

---

## 🛠️ Tech Stack

*   **Frontend:** React.js, Redux Toolkit, Axios, React Router, CSS3.
*   **Backend:** Node.js, Express, JSON Server (Mock Database).
*   **Authentication:** Custom JWT-like role-based auth.
*   **Email Service:** Nodemailer (Gmail SMTP).

---

## 🌐 Deployment Links

*   **Frontend (Netlify):** [Add Your Netlify Link Here]
*   **Backend (Render):** [Add Your Render Link Here]

---

## 📦 Installation & Setup

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/YOUR_USERNAME/pawmart.git
    cd pawmart
    ```

2.  **Install Dependencies**
    ```bash
    cd react/reactapp
    npm install
    ```

3.  **Configure Environment Variables**
    Create a `.env` file in `react/reactapp/` and add your email credentials:
    ```env
    EMAIL_USER=your-email@gmail.com
    EMAIL_PASS=your-app-password
    ```

4.  **Run the App (Concurrent)**
    ```bash
    npm start
    ```
    *This starts both React (Port 3000) and Server (Port 8080).*

---

## 📸 Screenshots

*(Add screenshots of your Dashboard, Pet View, and Order Tracking here if you like!)*

---

### Made with ❤️ by Vishnu

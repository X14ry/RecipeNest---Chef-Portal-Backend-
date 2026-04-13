# RecipeNest

**A Full-Stack Recipe Sharing Platform for Chefs & Food Lovers**

A modern, beautiful, and production-ready platform where chefs can share recipes, manage their portfolios, and connect with food enthusiasts. Built with **MERN Stack** (MongoDB, Express, React, Node.js).

---

## Features

### Frontend
- Beautiful & responsive UI with smooth animations
- Chef profiles with recipe portfolios
- Advanced recipe search, filtering & sorting
- Review system with star ratings
- Favorites, Share & Print functionality
- Admin dashboard with analytics
- Dark/Light mode support

### Backend
- Secure JWT Authentication
- Role-based access (User, Chef, Admin)
- Full Recipe CRUD operations
- Review system with automatic rating calculation
- Chef profile management
- Admin moderation tools
- Global error handling & security

---

## Tech Stack

### Frontend
- **React 18** + **Vite**
- **Tailwind CSS**
- **Framer Motion** (animations)
- **React Router DOM**
- **Axios** + **Context API**
- **Lucide React** (icons)

### Backend
- **Node.js** + **Express**
- **MongoDB** + **Mongoose**
- **JWT Authentication**
- **bcryptjs** (password hashing)
- **Helmet, CORS, Rate Limiting**

---

## Project Structure

```bash
recipe-nest/
├── backend/                  # Node.js + Express Backend
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── server.js
│   ├── seed.js
│   ├── package.json
│   └── .env
├── frontend/                 # React + Vite Frontend
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env
├── README.md
└── .gitignore

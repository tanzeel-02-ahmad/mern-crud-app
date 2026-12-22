# Responsive MERN CRUD Application

A full-stack CRUD (Create, Read, Update, Delete) web application built with **MongoDB Atlas**, **Express.js**, **React.js**, and **Node.js**, featuring a responsive user interface (`Navbar`, `AllUsers`, `AddUser`, `EditUser`, `NotFound`, and `TanzeelAhmad`), API error handling, and two-tier deployment on **Vercel**.

## Live Links & Repository

* **GitHub Repository:** https://github.com/tanzeel-02-ahmad/mern-crud-app.git

* **Backend API (Vercel):** https://[**mern-crud-backend-ruddy.vercel.app**](https://mern-crud-backend-ruddy.vercel.app/)

* **Frontend App (Vercel):** https://[**mern-crud-frontend-gules.vercel.app**](https://mern-crud-frontend-gules.vercel.app/)

## Tech Stack

* **Frontend:** React.js, JavaScript (ES6+), Axios, HTML5, CSS3, Responsive UI Components

* **Backend:** Node.js, Express.js, Mongoose (`server/vercel.json` for serverless routing)

* **Database:** MongoDB Atlas

* **Version Control & Hosting:** Git, GitHub, Vercel

## Project Structure

```
mern-crud-app/
├── .gitignore
├── README.md
├── client/                  # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── Assets/
│   │   ├── components/      # Navbar, AllUsers, AddUser, EditUser, NotFound, TanzeelAhmad
│   │   ├── service/         # Axios API layer
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── server/                  # Node + Express Backend
    ├── controller/
    ├── database/
    ├── routes/
    ├── schema/
    ├── index.js
    ├── vercel.json
    └── package.json

```

## Local Setup

### 1. Clone the Repository

```
git clone https://github.com/tanzeel-02-ahmad/mern-crud-app.git
cd mern-crud-app

```

### 2. Run the Backend (`server`)

`server/` folder ke andar ek `.env` file banayein:

```
PORT=8000
DB_USERNAME=your_mongodb_username
DB_PASSWORD=your_mongodb_password

```

Dependencies install karein aur backend start karein:

```
cd server
npm install
npm start

```

### 3. Run the Frontend (`client`)

Ek naya terminal `client/` folder mein kholein, dependencies install karein, aur React app start karein:

```
cd client
npm install
npm start

```

## Deployment Notes (Vercel & MongoDB Atlas)

1. **MongoDB Atlas Network Access:** Whitelist `0.0.0.0/0` in **Network Access** so Vercel serverless functions can connect reliably.

2. **Backend Environment Variables:** Configure `DB_USERNAME` and `DB_PASSWORD` in the backend Vercel project settings with Root Directory set to `server`.

3. **Frontend Environment Variable:** Set `REACT_APP_API_URL=https://mern-crud-backend-ruddy.vercel.app` (without a trailing slash) in the frontend Vercel project settings with Root Directory set to `client`.
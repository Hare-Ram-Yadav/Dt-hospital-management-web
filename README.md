# Hospital Management System

A complete Hospital Management & Billing System built with Node.js, Express, and MongoDB. This system features distinct portals for Admin, Doctors, and Patients, facilitating efficient hospital operations.

## Features

- **Admin Portal**: 
    - Manage Doctors and Patients
    - Oversee Appointments and Billing
    - Dashboard with system overview
- **Doctor Portal**:
    - View assigned Patients
    - Manage Appointments
    - Create Prescriptions
- **Patient Portal**:
    - Book Appointments
    - View Prescriptions and Medical History
    - View Bills

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Frontend**: EJS (Embedded JavaScript templates), HTML, CSS
- **Authentication**: Passport.js

## Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/Hare-Ram-Yadav/Dt-hospital-management-web.git
    cd Dt-hospital-management-web
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    Create a `.env` file in the root directory and add the following variables:
    ```env
    PORT=3000
    MONGODB_URI=mongodb://localhost:27017/hospital_db
    SESSION_SECRET=your_secret_key
    ```

4.  **Start the Application**
    ```bash
    npm start
    ```
    The server will start on `http://localhost:3000`.

## Default Admin Credentials

When the application starts for the first time, a default admin account is created (if not already present):

- **Email**: `admin@hospital.com`
- **Password**: `admin123`

## License

This project is licensed under the MIT License.

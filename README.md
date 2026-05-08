# School Management API

Simple Node.js + Express + MySQL APIs for:

- Adding schools
- Listing schools sorted by distance from user location

## Project Structure

- `server.js` - app entry point
- `db.js` - MySQL connection pool
- `routes/schoolRoutes.js` - route definitions
- `controllers/schoolController.js` - API logic + Haversine formula
- `.env` - local environment variables
- `postman_collection.json` - ready Postman collection

## Prerequisites

- Node.js (v16+ recommended)
- MySQL Server

## 1) Create Database and Table

Run this SQL in MySQL:

```sql
CREATE DATABASE IF NOT EXISTS school_db;
USE school_db;

CREATE TABLE IF NOT EXISTS schools (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  latitude FLOAT NOT NULL,
  longitude FLOAT NOT NULL
);
```

## 2) Configure Environment

Update `.env`:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=school_db
```

## 3) Install and Run

```bash
npm install
node server.js
```

Server starts at:

`http://localhost:3000`

## API Endpoints

### 1) Add School

- Method: `POST`
- URL: `http://localhost:3000/addSchool`
- Body (JSON):

```json
{
  "name": "ABC School",
  "address": "Jaipur",
  "latitude": 26.9124,
  "longitude": 75.7873
}
```

Success response:

```json
{
  "message": "School added successfully.",
  "schoolId": 1
}
```

### 2) List Schools by Proximity

- Method: `GET`
- URL: `http://localhost:3000/listSchools?latitude=26.9&longitude=75.8`

Response example:

```json
[
  {
    "id": 1,
    "name": "ABC School",
    "address": "Jaipur",
    "latitude": 26.9124,
    "longitude": 75.7873,
    "distance": 2.34
  }
]
```

## Notes

- Distance is calculated in kilometers using the Haversine formula.
- Input validation checks required fields and data types.

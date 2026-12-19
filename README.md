# AccessPulse – Accessibility Issue Reporting and Management System

## 1. Project Overview

**AccessPulse** is a MERN-stack web application designed to help communities identify, report, track, and resolve accessibility-related issues in public and shared spaces.

The application provides a centralized platform where users can report accessibility problems such as blocked wheelchair ramps, damaged pathways, inaccessible entrances, inadequate signage, and other infrastructure-related concerns.

Administrators can review submitted reports, monitor reported issues, update their status, and manage the resolution process.

The primary objective of AccessPulse is to improve accessibility, encourage community participation, and make issue management more transparent and organized.

## 2. Problem Statement

People with disabilities and individuals with mobility challenges frequently encounter accessibility barriers in public spaces and buildings.

Some common problems include:

- Wheelchair ramps blocked by vehicles or other obstacles.
- Damaged or uneven pathways.
- Inaccessible building entrances.
- Missing accessibility signs.
- Poorly maintained public facilities.
- Lack of an organized mechanism to report and track accessibility issues.

Traditional reporting methods may not provide sufficient visibility into the status of complaints or ensure that reported problems receive attention.

AccessPulse addresses these challenges by providing a digital reporting and management platform.

## 3. Project Objectives

The main objectives of AccessPulse are:

1. Provide an easy-to-use interface for reporting accessibility problems.
2. Allow users to describe issues and provide relevant location information.
3. Support image uploads to help administrators understand reported problems.
4. Provide a centralized dashboard for managing reports.
5. Allow administrators to update the status of reported issues.
6. Enable users to monitor the progress of their submissions.
7. Improve transparency and accountability in accessibility issue management.
8. Promote inclusive and accessible communities.

## 4. Key Features

### 4.1 User Authentication

- User registration and login.
- Secure authentication.
- Role-based access for users and administrators.
- Protected application routes.

### 4.2 Accessibility Issue Reporting

Users can submit accessibility-related complaints through a reporting interface.

Each report can include:

- Issue title.
- Detailed description.
- Issue category.
- Location of the problem.
- Supporting image, where applicable.

### 4.3 Image Upload

Users can upload images related to the reported accessibility issue.

Images help administrators visually understand the problem and make better decisions when reviewing reports.

Cloudinary is used for image storage and delivery.

### 4.4 User Dashboard

Users can access their submitted reports and monitor their progress.

The dashboard provides information about:

- Submitted reports.
- Report descriptions.
- Issue categories.
- Submission dates.
- Current report status.

### 4.5 Administrator Dashboard

Administrators can access a centralized dashboard to manage submitted accessibility reports.

Administrative functionality includes:

- Viewing submitted reports.
- Reviewing issue descriptions and images.
- Monitoring reported accessibility problems.
- Updating report statuses.
- Managing the issue resolution workflow.

### 4.6 Report Status Tracking

Reports move through different stages of the management process.

The application supports status tracking, including:

- Submitted
- Pending
- In Progress
- Resolved

The available status values depend on the application's implemented workflow.

### 4.7 Responsive User Interface

The frontend is designed to provide a simple and understandable experience across different screen sizes.

The interface focuses on making accessibility reporting straightforward for users.

## 5. Technology Stack

The application is developed using the MERN stack.

| Technology | Purpose |
|---|---|
| MongoDB Atlas | Cloud database for storing application data |
| Express.js | Backend web framework |
| React.js | Frontend user interface |
| Node.js | Backend JavaScript runtime |
| Vite | Frontend development and build tool |
| Mongoose | MongoDB object data modeling |
| Cloudinary | Image storage and delivery |
| JWT | Authentication |
| CSS | Application styling |
| Git | Version control |
| GitHub | Source code management |

### Development Tools and AI Assistance

The development process also involved AI-assisted coding and problem-solving tools.

**Code0**
- Assisted with application development and implementation.
- Helped structure and generate code for application functionality.
- Supported development iterations and improvements.

**ChatGPT**
- Assisted with understanding requirements.
- Helped troubleshoot technical issues.
- Supported code analysis and debugging.
- Assisted with documentation and README preparation.

AI-generated suggestions were reviewed and integrated into the application development workflow.

## 6. System Architecture

AccessPulse follows a client-server architecture.

The frontend communicates with the backend through REST API endpoints. The backend processes requests, performs authentication and validation, interacts with MongoDB, and returns appropriate responses.

Cloudinary is used separately for image storage and delivery.

### Application Workflow

```text
             USER / ADMIN
                  |
                  v
          REACT FRONTEND
              (Vite)
                  |
                  v
             HTTP Requests
                  |
                  v
          EXPRESS BACKEND
              (Node.js)
                  |
          +-------+-------+
          |               |
          v               v
      MONGODB          CLOUDINARY
       ATLAS           IMAGE STORAGE
          |               |
          +-------+-------+
                  |
                  v
            API RESPONSE
                  |
                  v
          REACT FRONTEND
                  |
                  v
          UPDATED INTERFACE
```

### How the Application Works

1. A user registers or logs into AccessPulse.
2. The user accesses the reporting interface.
3. The user enters the issue details and location.
4. The user can attach an image to provide additional information.
5. The frontend sends the report information to the backend.
6. The backend processes the request and stores the report in MongoDB.
7. Administrators access the submitted reports through their dashboard.
8. Administrators review reports and update their status.
9. Users can view the updated status of their reports.

## 7. Project Folder Structure

The project follows a modular structure that separates frontend and backend responsibilities.

```text
accesspulse-mern/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── docs/
│   ├── api.md
│   └── screenshots/
│       ├── admin-dashboard.png
│       ├── create-report.png
│       ├── login.png
│       ├── report-details.png
│       ├── status-history.png
│       └── user-dashboard.png
│
├── .gitignore
└── README.md
```

*Note: Individual filenames and directories may vary depending on the final implementation.*

## 8. Installation and Setup

Follow these instructions to run AccessPulse locally.

### Prerequisites

Install the following before starting:

- Node.js
- npm
- Git
- MongoDB Atlas account
- Cloudinary account

### Step 1: Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Navigate into the project directory:

```bash
cd accesspulse-mern
```

### Step 2: Install Backend Dependencies

Navigate to the server directory:

```bash
cd server
```

Install the dependencies:

```bash
npm install
```

### Step 3: Configure Backend Environment Variables

Create a `.env` file inside the server directory.

Add the required configuration values:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name

CLOUDINARY_API_KEY=your_cloudinary_api_key

CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Replace the placeholder values with the actual credentials from your MongoDB Atlas and Cloudinary accounts.

**Important:** Never upload `.env` files, database credentials, API secrets, or authentication secrets to GitHub.

### Step 4: Start the Backend Server

From the server directory, run:

```bash
npm run dev
```

If the project uses a different development script, use the corresponding command defined in `server/package.json`.

The backend should start on the configured port.

### Step 5: Install Frontend Dependencies

Open another terminal and navigate to the client directory:

```bash
cd accesspulse-mern/client
```

Install dependencies:

```bash
npm install
```

### Step 6: Start the Frontend

Run:

```bash
npm run dev
```

Vite will start the frontend development server.

By default, the application is available at:

```text
http://localhost:5173
```

Open this URL in your browser to access AccessPulse.

## 9. Database Configuration

AccessPulse uses MongoDB Atlas as its cloud database.

MongoDB stores application information such as:

- User account information.
- Authentication-related data.
- Accessibility reports.
- Issue descriptions.
- Report categories.
- Location information.
- Report status.
- Image references.

Mongoose is used to define schemas and interact with MongoDB.

### Database Connection

The backend uses a dedicated database configuration module to establish the MongoDB connection.

The MongoDB connection string is supplied through the `MONGODB_URI` environment variable.

The application also includes DNS configuration to help resolve MongoDB Atlas SRV records in environments where the default DNS resolver encounters issues.

## 10. Image Storage Using Cloudinary

Cloudinary is integrated to support image uploads for accessibility reports.

### Why Cloudinary?

Storing images directly inside the MongoDB database is generally not ideal for an application that handles user-uploaded images.

Cloudinary provides:

- Cloud-based image storage.
- Image delivery through a CDN.
- Image optimization.
- Accessible image URLs.
- Reduced need to store image binaries in the application database.

### Image Upload Workflow

1. A user selects an image while submitting a report.
2. The frontend sends the image through the application's upload workflow.
3. The backend processes the upload.
4. Cloudinary stores the image.
5. Cloudinary returns an image URL.
6. The application stores the image reference along with the report information.
7. Administrators can view the uploaded image while reviewing the report.

## 11. Testing and Validation

The application was checked through development and build validation.

The following areas were considered during testing:

| Test Area | Validation |
|---|---|
| Frontend startup | Verified Vite development server startup |
| Backend startup | Checked backend server initialization |
| Database connection | Checked MongoDB Atlas connectivity |
| Authentication | Checked registration and login workflows |
| Issue reporting | Checked report submission functionality |
| Image upload | Checked image upload integration |
| Admin dashboard | Checked report visibility and management |
| Status updates | Checked report status management |
| Production build | Executed frontend production build |

### Production Build

The frontend production build was validated using:

```bash
npm run build
```

The Vite production build completed successfully, generating the optimized frontend files inside the `dist` directory.

## 12. Screenshots and Application Documentation

The `docs/screenshots/` directory contains screenshots demonstrating the major features and workflows of the AccessPulse application.

### 12.1 User Login

The login page allows registered users to securely access the application.

![AccessPulse Login](docs/screenshots/login.png)

### 12.2 User Dashboard

The user dashboard provides access to submitted accessibility reports and their current status.

![User Dashboard](docs/screenshots/user-dashboard.png)

### 12.3 Create Accessibility Report

Users can submit accessibility issues by providing relevant details, descriptions, categories, locations, and supporting images.

![Create Accessibility Report](docs/screenshots/create-report.png)

### 12.4 Report Details

The report details section provides information about a submitted accessibility issue.

![Report Details](docs/screenshots/report-details.png)

### 12.5 Administrator Dashboard

Administrators can view and manage accessibility reports through a centralized dashboard.

![Administrator Dashboard](docs/screenshots/admin-dashboard.png)

### 12.6 Report Status History

The status history screenshot demonstrates the tracking of report updates and their progress through the management workflow.

![Report Status History](docs/screenshots/status-history.png)

## 13. Security Considerations

The application follows basic security practices:

- Authentication for protected application functionality.
- Role-based authorization for administrative functionality.
- Environment variables for sensitive configuration.
- Server-side request handling.
- Protected API routes.
- Separation of frontend and backend responsibilities.
- Sensitive credentials excluded from version control.

## 14. Version Control and Development Workflow

Git and GitHub were used to manage the source code and development changes.

The development workflow involved:

1. Setting up the project structure.
2. Implementing frontend components.
3. Developing backend APIs.
4. Integrating MongoDB Atlas.
5. Implementing authentication and authorization.
6. Integrating image upload functionality.
7. Building user and administrator dashboards.
8. Testing application workflows.
9. Fixing implementation and configuration issues.
10. Validating the production build.
11. Preparing project documentation.

AI-assisted development tools were used to support implementation, debugging, and code improvements. Changes were reviewed and validated as part of the development process.

## 15. Future Enhancements

The following improvements can be considered for future versions:

- Email notifications when report statuses change.
- Real-time notifications for administrators.
- Interactive maps for identifying reported accessibility problems.
- Advanced report filtering and search.
- Analytics and reporting dashboards.
- Accessibility-focused UI improvements.
- Mobile application support.
- Priority-based issue management.
- Automatic image analysis for identifying accessibility barriers.

## 16. Expected Impact

AccessPulse aims to make accessibility issue reporting more efficient and transparent.

By providing a centralized reporting and management platform, the application can:

- Encourage people to report accessibility barriers.
- Help administrators identify problems.
- Improve communication between users and administrators.
- Support timely issue resolution.
- Promote inclusive public and community spaces.

## 17. Conclusion

AccessPulse demonstrates how modern web technologies can be used to address practical accessibility challenges.

By combining React, Node.js, Express.js, MongoDB Atlas, and Cloudinary, the application provides a platform for reporting, monitoring, and managing accessibility-related issues.

The project focuses on usability, transparency, and community participation, with the broader goal of helping create more accessible environments.

---

**Project Name:** AccessPulse

**Project Type:** Full-Stack Web Application

**Architecture:** MERN Stack

**Frontend:** React.js with Vite

**Backend:** Node.js and Express.js

**Database:** MongoDB Atlas

**Image Storage:** Cloudinary

**Version Control:** Git and GitHub
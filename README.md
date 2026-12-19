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
3. Provide a centralized dashboard for managing reports.
4. Allow administrators to update the status of reported issues.
5. Enable users to monitor the progress of their submissions.
6. Improve transparency and accountability in accessibility issue management.
7. Promote inclusive and accessible communities.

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

### 4.3 User Dashboard

Users can access their submitted reports and monitor their progress.

The dashboard provides information about:

- Submitted reports.
- Report descriptions.
- Issue categories.
- Submission dates.
- Current report status.

### 4.4 Administrator Dashboard

Administrators can access a centralized dashboard to manage submitted accessibility reports.

Administrative functionality includes:

- Viewing submitted reports.
- Reviewing issue descriptions.
- Monitoring reported accessibility problems.
- Updating report statuses.
- Managing the issue resolution workflow.

### 4.5 Report Status Tracking

Reports can move through different stages of the management process.

The application supports status tracking, including:

- Submitted
- Pending
- In Progress
- Resolved

The available status values depend on the application's implemented workflow.

### 4.6 Responsive User Interface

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
| JWT | Authentication |
| CSS | Application styling |
| Git | Version control |
| GitHub | Source code management |

### Development Tools

- Visual Studio Code – Code editor.
- Code0 VS Code Extension – AI-assisted development.
- ChatGPT – Technical assistance, troubleshooting, and documentation.
- Git and GitHub – Version control and source code management.

## 6. System Architecture

AccessPulse follows a client-server architecture.

The frontend communicates with the backend through REST API endpoints. The backend processes requests, performs authentication and validation, interacts with MongoDB, and returns appropriate responses.

### Application Architecture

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
                  v
              MONGODB
               ATLAS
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
4. The frontend sends the report information to the backend.
5. The backend validates and processes the request.
6. The report information is stored in MongoDB.
7. Administrators access submitted reports through their dashboard.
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

Install dependencies:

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
```

Replace the placeholder values with your actual MongoDB Atlas connection string and JWT secret.

**Important:** Never upload `.env` files, database credentials, or authentication secrets to GitHub.

### Step 4: Start the Backend Server

From the server directory, run:

```bash
npm run dev
```

If the project uses a different development script, use the corresponding command defined in `server/package.json`.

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

Mongoose is used to define schemas and interact with MongoDB.

### Database Connection

The backend uses a dedicated database configuration module to establish the MongoDB connection.

The MongoDB connection string is supplied through the `MONGODB_URI` environment variable.

The application also includes DNS configuration to help resolve MongoDB Atlas SRV records in environments where the default DNS resolver encounters issues.

## 10. Testing and Validation

The application was checked through development and build validation.

The following areas were considered during testing:

| Test Area | Validation |
|---|---|
| Frontend startup | Verified Vite development server startup |
| Backend startup | Checked backend server initialization |
| Database connection | Checked MongoDB Atlas connectivity |
| Authentication | Checked registration and login workflows |
| Issue reporting | Checked report submission functionality |
| Admin dashboard | Checked report visibility and management |
| Status updates | Checked report status management |
| Production build | Executed frontend production build |

### Production Build

The frontend production build was validated using:

```bash
npm run build
```

The Vite production build completed successfully, generating optimized frontend files inside the `dist` directory.

## 11. Screenshots and Application Documentation

The `docs/screenshots/` directory contains screenshots demonstrating the major features and workflows of the AccessPulse application.

### 11.1 User Login

The login page allows registered users to access the application.

![AccessPulse Login](docs/screenshots/login.png)

### 11.2 User Dashboard

The user dashboard provides access to submitted accessibility reports and their current status.

![User Dashboard](docs/screenshots/user-dashboard.png)

### 11.3 Create Accessibility Report

Users can submit accessibility issues by providing relevant details, descriptions, categories, and locations.

![Create Accessibility Report](docs/screenshots/create-report.png)

### 11.4 Report Details

The report details section provides information about a submitted accessibility issue.

![Report Details](docs/screenshots/report-details.png)

### 11.5 Administrator Dashboard

Administrators can view and manage accessibility reports through a centralized dashboard.

![Administrator Dashboard](docs/screenshots/admin-dashboard.png)

### 11.6 Report Status History

The status history screenshot demonstrates the tracking of report updates and their progress through the management workflow.

![Report Status History](docs/screenshots/status-history.png)

## 12. AI-Assisted Development Experience – Code0

### Overview

During the development of AccessPulse, Code0, an AI-powered development assistant available through the VS Code extension, was used to support different stages of application development.

Code0 assisted with understanding the existing project structure, developing application components, backend implementation, troubleshooting technical issues, and reviewing application changes.

AI-generated suggestions were reviewed and relevant changes were integrated into the development workflow.

The following activities describe the use of AI-assisted development during the project. Only activities actually performed with Code0 should be represented as Code0 contributions.

### Activity 1: Project Understanding and React Component Development

**Objective:**

Understand the existing application structure and develop the frontend components required for AccessPulse.

**How Code0 Helped:**

- Assisted in understanding the existing React project structure.
- Helped identify the purpose of frontend components and pages.
- Supported the development and refinement of React components.
- Helped organize application functionality into reusable components.
- Assisted with improving the user interface and navigation.

**Independent Verification:**

- Reviewed the generated React code.
- Ran the frontend using the Vite development server.
- Checked whether the components rendered correctly.
- Verified navigation and user interactions through the browser.

**Outcome:**

The React frontend was developed to support user authentication, accessibility issue reporting, user dashboards, and administrative functionality.

### Activity 2: Backend API Development and Integration

**Objective:**

Develop backend functionality to process user requests and connect the frontend with the database.

**How Code0 Helped:**

- Assisted with understanding the Express.js backend structure.
- Supported the development and organization of API routes.
- Helped with backend request handling and application logic.
- Assisted with connecting frontend API calls to backend endpoints.
- Supported debugging of frontend and backend integration issues.

**Independent Verification:**

- Reviewed the backend implementation.
- Started the Node.js and Express server.
- Tested application workflows through the frontend.
- Checked whether requests were processed and appropriate responses were returned.

**Outcome:**

The backend functionality was organized to support user authentication, accessibility report submission, report retrieval, and administrative report management.

### Activity 3: MongoDB Atlas Integration and DNS Troubleshooting

**Objective:**

Establish a reliable connection between the Node.js backend and MongoDB Atlas.

**How Code0 Helped:**

- Assisted in analyzing the MongoDB connection configuration.
- Helped investigate DNS resolution issues affecting MongoDB Atlas SRV records.
- Supported troubleshooting of database connection errors.
- Helped review the database configuration and connection handling.

**Independent Verification:**

- Inspected the MongoDB connection configuration.
- Verified the presence of the MongoDB connection string in environment variables.
- Tested the backend database connection.
- Checked whether the application could communicate with MongoDB Atlas.

**Outcome:**

The MongoDB connection configuration was improved to address DNS resolution problems, allowing the backend to establish a database connection in the tested environment.

### Activity 4: Application Debugging and Issue Resolution

**Objective:**

Identify and resolve frontend and backend issues encountered during application development.

**How Code0 Helped:**

- Assisted in understanding error messages.
- Supported debugging of React components and application workflows.
- Helped analyze backend configuration and API-related problems.
- Assisted with reviewing code changes and identifying potential implementation issues.

**Independent Verification:**

- Reproduced issues during application execution.
- Inspected browser output and developer tools.
- Checked backend terminal messages.
- Tested the affected application functionality after applying fixes.

**Outcome:**

Development issues were investigated and addressed through iterative debugging and testing, improving application stability.

### Activity 5: Production Build Validation and Documentation

**Objective:**

Prepare the application for submission by validating the frontend build and documenting the project.

**How Code0 Helped:**

- Assisted with reviewing the project structure.
- Supported analysis of build-related issues.
- Helped organize technical explanations and development documentation.
- Assisted with reviewing project documentation.

**Independent Verification:**

- Executed the frontend production build using `npm run build`.
- Checked the generated production files.
- Reviewed the README documentation.
- Verified the screenshots and documentation paths in the GitHub repository.

**Outcome:**

The frontend production build completed successfully, and project documentation was prepared with application screenshots, setup instructions, architecture information, and development details.

### Independent Understanding and Verification

Code0 was used as a development assistance tool rather than as a replacement for understanding the application.

Throughout development:

- AI-generated suggestions were reviewed before integration.
- Application behavior was checked through actual execution.
- Frontend and backend functionality was tested.
- Database connectivity was verified.
- Build output was examined to identify errors.
- Implementation decisions were reviewed to ensure they matched the application's requirements.

The development process strengthened practical understanding of full-stack application development, debugging, API integration, database connectivity, and software documentation.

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
6. Building user and administrator dashboards.
7. Testing application workflows.
8. Fixing implementation and configuration issues.
9. Validating the production build.
10. Preparing project documentation.

AI-assisted development tools were used to support implementation, debugging, and code improvements. Changes were reviewed and validated as part of the development process.

## 15. Future Enhancements

The following improvements can be considered for future versions:

- Image upload integration using Cloudinary.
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

By combining React, Node.js, Express.js, and MongoDB Atlas, the application provides a platform for reporting, monitoring, and managing accessibility-related issues.

The project focuses on usability, transparency, and community participation, with the broader goal of helping create more accessible environments.

---

**Project Name:** AccessPulse

**Project Type:** Full-Stack Web Application

**Architecture:** MERN Stack

**Frontend:** React.js with Vite

**Backend:** Node.js and Express.js

**Database:** MongoDB Atlas

**Version Control:** Git and GitHub
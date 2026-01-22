# Upanzi Program Management System

The Upanzi Program Management System is a robust platform designed to streamline the organization and management of social protection programs. It consumes the API gateway from the Backend API repo and provides a comprehensive interface for program administrators, coordinators, and integrators. This project is written in JavaScript using the Next.js framework with Redux Toolkit for state management and Material-UI for the user interface.

## 🌟 Key Features

### Program Management

-   **Multi-step Program Creation**: Create programs with detailed information, team assignments, and file uploads
-   **Program Status Control**: Approve, reject, or set programs to pending status
-   **Team Assignment**: Assign and manage coordinators and integrators for each program
-   **File Upload Support**: Bulk import beneficiary and product data via CSV files

### Beneficiary Management

-   **Beneficiary Profiles**: Manage detailed beneficiary information including UIN/VID
-   **Subsidy Configuration**: Add, edit, and remove product subsidies with percentage discounts
-   **Personal Information Editing**: In-line editing of beneficiary details
-   **Authentication Support**: Manual authentication of beneficiaries

### User & Role Management

-   **Role-based Access Control**: Support for Admin, Program Admin, Viewer, Coordinator, and Integrator roles
-   **User Status Management**: Activate/deactivate user accounts
-   **Dynamic Team Management**: Real-time addition and removal of program admins

### Notifications & Integrations

-   **Google Chat Integration**: Automatic notifications to team space when demo requests are submitted
-   **Real-time Alerts**: Instant notifications with formatted cards showing contact details and demo preferences
-   **Secure Webhook Management**: Server-side webhook handling for enhanced security

## 🏗️ Project Architecture

### Frontend Stack

-   **Next.js 15+**: React framework with modern app directory structure
-   **Redux Toolkit**: State management with RTK Query for API integration
-   **Material-UI (MUI)**: Component library for consistent UI design
-   **Day.js**: Date manipulation and formatting

### Key Components Structure

```
components/
├── Program/
│   ├── CreateProgram.jsx         # Multi-step program creation form
│   ├── ProgramDetailsModal.jsx   # Comprehensive program details view
│   ├── AddCoordinator.jsx        # Coordinator assignment interface
│   ├── AddIntegrators.jsx        # Integrator assignment interface
│   └── AttendeeDrawer.jsx        # Beneficiary management sidebar
├── DataTable/                    # Reusable data table components
└── Layout/                       # Application layout components
```

### State Management

```
lib/features/
├── program/
│   └── programSlice.js           # Program CRUD operations and status management
├── user/
│   └── userSlice.js              # User management and role-based filtering
└── integrators/
    └── integratorsSlice.js       # Integrator management and assignments
```

## Getting Started

### Prerequisites

-   Node.js (version 16.0 or higher)
-   npm or yarn package manager

### Installation & Setup

1. **Clone the repository**

    ```bash
    git clone <repository-url>
    cd ceb-frontend
    ```

2. **Install dependencies**

    ```bash
    npm install
    # or
    yarn install
    ```

3. **Environment Configuration**
   Create a `.env.local` file with your API configuration:

    ```env
    NEXT_PUBLIC_API_BASE_URL=your_api_base_url
    ```

4. **Run the development server**
    ```bash
    npm run dev
    # or
    yarn dev
    ```

## How to run the application

-   Open [http://localhost:3005](http://localhost:3005) with your browser to run the application locally.
-   Open [https://example.com](https://example.com/)
    with your browser to run the deployed version online

## 🔧 API Integration

The application integrates with the backend API for:

### Program Operations

-   **GET /programs** - Fetch all programs with filtering
-   **POST /programs** - Create new programs with file uploads
-   **PATCH /programs/:id/coordinators** - Manage program coordinators
-   **PATCH /programs/:id/integrators** - Manage program integrators
-   **PATCH /programs/:id/status** - Update program status

### User & Beneficiary Operations

-   **GET /users** - Fetch users by role (coordinators/integrators)
-   **GET /programs/:id/beneficiaries** - Fetch program beneficiaries
-   **PATCH /programs/:id/beneficiary-subsidy** - Update beneficiary subsidies
-   **PATCH /programs/:id/citizen/:uin** - Authenticate beneficiaries

### Data Management

-   **POST /programs (FormData)** - Upload CSV files for bulk import
-   **PATCH /programs/:id/files** - Upload missing program files

## 🎯 User Workflows

### Creating a Program

1. Admin navigates to Programs page
2. Clicks "Add Program" button
3. Completes 3-step form:
    - **Step 1**: Basic information (name, description, dates)
    - **Step 2**: Team selection (coordinators and integrators)
    - **Step 3**: File uploads (products and beneficiaries CSV)
4. System validates and creates program

### Managing Beneficiaries

1. Open program details from data table
2. View beneficiary list with subsidy information
3. Click beneficiary row to open detailed view
4. Edit personal information (UIN/VID) inline
5. Add/modify/remove product subsidies
6. Save changes with real-time validation

### Team Management

1. Access program details modal
2. Navigate to Coordinators/Integrators tabs
3. Use floating action button to add team members
4. Select from filtered dropdown (excludes already assigned)
5. Remove team members with confirmation dialog

## Deployment

To deploy this project you can use the Dockerfile in the repository to create a new docker image.

```bash
docker build -t ceb-frontend:latest .
docker run -p 3005:3000 ceb-frontend:latest
```

[More Docker Help](https://docs.docker.com/build/)

### Environment Variables (Production)

```env
NEXT_PUBLIC_API_BASE_URL=https://your-production-api.com
NODE_ENV=production
```

## 🎨 Design & UI/UX

### Wireframes

Before coding the pages, we first created the wireframes of our pages using [Figma](https://www.figma.com/best-practices/guide-to-developer-handoff/components-styles-and-documentation/)

-   You can find [wireframes here](https://example.com/prototype)

### Design System

-   **Material-UI Components**: Consistent design language across the application
-   **Responsive Design**: Mobile-first approach with breakpoint optimization
-   **Color Scheme**: Primary blue theme with semantic color usage
-   **Typography**: Clear hierarchy with Material Design typography scales

## 🤝 Contributing

1. Follow the existing code structure and patterns
2. Use Material-UI components consistently
3. Implement proper error handling and loading states
4. Test all functionality thoroughly
5. Document any new features or changes

## 📁 Additional Resources

-   **Backend API Repository**: [https://example.com]
-   **API Documentation**: [https://example.com/api-docs/]
-   **Google Chat Notifications Setup**: [docs/GOOGLE-CHAT-NOTIFICATIONS.md](docs/GOOGLE-CHAT-NOTIFICATIONS.md)
-   **Design System**: Material-UI documentation
-   **State Management**: Redux Toolkit documentation

![System Architecture](./docs/system-architecure/image.png)

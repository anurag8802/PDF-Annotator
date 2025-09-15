# PDF Annotator

A full-stack web application for viewing, annotating, and managing PDF documents with user authentication and highlight persistence.

## Features

- **User Authentication**
  - Secure login/register system
  - JWT-based authentication
  - Protected routes and API endpoints

- **PDF Management**
  - Upload and store PDF files
  - Organize PDFs in a personal library
  - View uploaded PDFs in-browser
  - Rename and delete PDFs

- **PDF Annotation**
  - Highlight text in PDFs
  - Save and persist highlights
  - Restore highlights when reopening PDFs
  - Real-time highlight updates

## Architecture

### Frontend (React + TypeScript)
- **Framework**: React with TypeScript
- **Routing**: React Router v6
- **UI Components**: Material-UI (MUI)
- **PDF Handling**: PDF.js for rendering and annotations
- **State Management**: React Context for auth and local state
- **HTTP Client**: Axios for API communication

### Backend (Node.js + Express)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **File Storage**: Local file system
- **API**: RESTful endpoints

## Project Structure

```
pdf-annotator/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── contexts/        # React contexts (auth, etc.)
│   │   ├── pages/          # Page components
│   │   └── types/          # TypeScript type definitions
│   └── public/             # Static files
└── backend/                # Express backend server
    ├── routes/            # API route definitions
    ├── models/           # MongoDB models
    ├── middleware/       # Express middlewares
    └── uploads/         # PDF file storage
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn package manager

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a .env file (see Environment Setup below)

4. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a .env file (see Environment Setup below)

4. Start the development server:
   ```bash
   npm run dev
   ```

## Environment Setup

### Backend (.env)
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/pdf-annotator
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3001/api
```

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - User login

### PDF Management
- GET `/api/pdf/list` - Get user's PDF library
- POST `/api/pdf/upload` - Upload new PDF
- GET `/api/pdf/:uuid` - Get specific PDF
- PUT `/api/pdf/:uuid` - Update PDF metadata
- DELETE `/api/pdf/:uuid` - Delete PDF

### Annotations
- GET `/api/annotations/:pdfId` - Get highlights for a PDF
- POST `/api/annotations/:pdfId` - Save new highlight
- DELETE `/api/annotations/:pdfId/:highlightId` - Delete highlight

## Security Considerations

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- File type validation for PDF uploads
- CORS configuration for API security
- Protected routes and endpoints

## Development Tools

- VS Code editor
- MongoDB Compass for database management
- Postman for API testing
- React Developer Tools
- Chrome DevTools

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.
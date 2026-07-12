# Secure Document Vault

A secure cloud-based document storage application built using Node.js, Express, MySQL, and Amazon S3. The application allows users to register, log in, upload, download, search, and delete documents securely.

---

## Features

- User Registration and Login
- Password Encryption using Bcrypt
- Session-based Authentication
- Upload Documents to Amazon S3
- Download Documents
- Delete Documents
- Search Uploaded Documents
- File Type Validation
- File Size Limit (20 MB)
- Responsive Dashboard

---

## Technologies Used

- Node.js
- Express.js
- EJS
- MySQL
- Amazon S3
- Bootstrap 5
- AWS SDK v3
- Multer
- Express Session
- Bcrypt

---

## Project Structure

```
secure-document-vault-aws-2026/
│
├── app.js
├── db.js
├── s3.js
├── package.json
├── README.md
│
├── public/
│   └── css/
│       └── dashboard.css
│
├── uploads/
│
└── views/
    ├── index.ejs
    ├── login.ejs
    ├── register.ejs
    └── dashboard.ejs
```

---

## Installation

Clone the repository:

```bash
git clone https://github.com/aditippatil26/secure-document-vault-aws-2026.git
```

Move into the project directory:

```bash
cd secure-document-vault-aws-2026
```

Install dependencies:

```bash
npm install
```

Run the application:

```bash
node app.js
```

The application will run on:

```
http://localhost:3000
```

---

## Database

Create a MySQL database named:

```
secure_document_vault
```

Update the database credentials in `db.js`.

---

## AWS Configuration

Create an Amazon S3 bucket and configure the credentials in `s3.js`.

Required:

- AWS Access Key
- AWS Secret Key
- AWS Region
- Bucket Name

---

## Supported File Types

- PDF
- DOC
- DOCX
- PPT
- PPTX
- JPG
- PNG

Maximum upload size:

```
20 MB
```

---

## Future Enhancements

- Email Verification
- Password Reset
- File Preview
- Folder Management
- Dark Mode
- Admin Dashboard
- Multi-factor Authentication

---

## Authors

Developed as an MCA Cloud Computing Project.

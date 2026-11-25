# Bajeti Bora

> **Make every shilling of your salary work harder.**

Bajeti Bora is a financial management web application designed to help people in Kenya make better decisions with their money.

With rising living costs, borrowing expenses, and unexpected financial demands, managing monthly income can be challenging. Bajeti Bora provides practical tools that help users understand their finances, track expenses, explore price changes, and make more informed financial decisions.

The project is built with a React frontend and a Flask backend, supported by a database and external data services.

---

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Available Commands](#available-commands)
- [Project Structure](#project-structure)
- [Team Contributions](#team-contributions)
- [Development Workflow](#development-workflow)
- [Quality Assurance](#quality-assurance)
- [External Data Sources](#external-data-sources)
- [License](#license)

---

## Features

Bajeti Bora brings together several tools to support everyday financial planning.

| Feature | Description |
|---|---|
| **Dashboard** | Presents important financial information and key figures in an easy-to-understand layout. |
| **Budget Management** | Helps users organize and manage their monthly budgets. |
| **Debt Management** | Provides tools for viewing and managing borrowing obligations. |
| **Savings Goals** | Helps users set and monitor their savings targets. |
| **Inflation Calculator** | Demonstrates how inflation affects the purchasing power of money. |
| **Price Tracking and Trends** | Helps users explore price information and understand changes over time. |
| **Financial Insights** | Brings useful financial information together to support better decisions. |

The application also includes reusable interface components, navigation, API services, loading indicators, and error handling.

---

## Technology Stack

### Frontend
- React
- Vite
- Tailwind CSS
- React Router
- JavaScript

### Backend
- Python
- Flask
- SQLAlchemy
- REST API

### Data and External Services
- Database integration
- World Bank Open Data API

### Development Tools
- Git and GitHub
- npm
- Python virtual environments
- Pytest
- Vite build tools

---

## Getting Started

Follow these instructions to set up the project locally.

### Prerequisites

Make sure you have the following installed:

- Git
- Node.js and npm
- Python 3
- pip
- A compatible database configured for the backend

### 1. Clone the repository

```bash
git clone git@github.com:SDF-FTH18M6-Capstones/Bajeti-bora.git
cd Bajeti-bora
```

### 2. Set up the backend

```bash
cd backend

python3 -m venv venv
source venv/bin/activate

pip install -r requirements.txt
```

Configure the backend environment variables using the environment template provided in the backend, if available.

### 3. Set up the frontend

Open a second terminal:

```bash
cd Bajeti-bora/frontend

npm install
```

Create the local environment file if required:

```bash
cp .env.example .env
```

Update the environment variables to match your local configuration.

---

## Running the Application

Run the backend and frontend in separate terminals.

### Backend

From the `backend` directory, with your virtual environment activated:

```bash
flask --app wsgi run --debug
```

The Flask development server should be available at:

```text
http://127.0.0.1:5000
```

### Frontend

From the `frontend` directory:

```bash
npm run dev
```

Vite will display the local frontend URL in the terminal, typically:

```text
http://localhost:5173
```

Make sure the frontend API configuration points to your running backend.

---

## Environment Configuration

The project uses environment variables to manage local configuration.

- Keep private credentials and secrets in local environment files.
- Use the provided `.env.example` files as configuration templates.
- Never commit private `.env` files or production secrets to GitHub.
- Restart the relevant development server after changing environment variables.

The frontend uses `VITE_API_BASE_URL` to configure its API connection. Set it to the appropriate backend API base URL for your local setup.

---

## Available Commands

### Frontend

Run these commands from the `frontend` directory.

| Command | Description |
|---|---|
| `npm install` | Installs frontend dependencies. |
| `npm run dev` | Starts the Vite development server. |
| `npm run build` | Generates an optimized production build. |
| `npm run preview` | Previews the production build locally. |
| `npm run lint` | Runs the configured code-quality checks. |

### Backend

Run these commands from the `backend` directory with the virtual environment activated.

| Command | Description |
|---|---|
| `pip install -r requirements.txt` | Installs Python dependencies. |
| `flask --app wsgi run --debug` | Starts the Flask development server. |
| `pytest` | Runs the backend test suite. |

---

## Project Structure

The repository is organized into separate frontend and backend applications.

```text
Bajeti-bora/
│
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   └── services/
│   ├── tests/
│   ├── wsgi.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## Team Contributions

Bajeti Bora was developed collaboratively, with each team member responsible for specific areas of the application.

| Team Member | Feature Branch | Responsibility |
|---|---|---|
| Jeff | `feature/tailwind-and-routing` | Tailwind CSS setup, application routing, main application structure, and custom hooks. |
| Abdi | `feature/dashboard-ui` | Dashboard interface, reusable stat cards, and navigation bar. |
| Yakin | `feature/calculator-ui` | Inflation calculator, trends interface, loading indicators, and error handling. |
| Edgar | `feature/readme-and-qa` | Project documentation, environment configuration, testing, and quality assurance. |
| Moha | `feature/api-service` | API service integration and frontend-backend communication. |

---

## Development Workflow

The team uses Git and GitHub for collaborative development and version control.

1. Pull the latest changes from the development branch:

   ```bash
   git checkout development
   git pull origin development
   ```

2. Switch to your feature branch:

   ```bash
   git checkout feature/your-branch
   ```

3. Make focused changes and commit them with clear messages:

   ```bash
   git add .
   git commit -m "Describe your changes"
   ```

4. Push your feature branch:

   ```bash
   git push origin feature/your-branch
   ```

5. Open a pull request and request a teammate's review.

6. Merge changes after review and successful quality checks.

The `development` branch is used for integration, while `main` contains the submission-ready project.

---

## Quality Assurance

Before changes are merged, the team checks that:

- Dependencies install successfully on a fresh setup.
- The frontend starts without errors.
- The backend starts and responds to API requests.
- Backend tests pass successfully.
- The frontend production build completes successfully.
- Application pages load and navigation works correctly.
- API integrations return the expected responses.
- No critical browser console errors occur.
- The interface remains usable on desktop and mobile screen sizes.

---

## External Data Sources

Bajeti Bora uses the World Bank Open Data API for economic and inflation-related information.

**World Bank API – Kenya Consumer Price Inflation:**

[View World Bank API data](https://api.worldbank.org/v2/country/KEN/indicator/FP.CPI.TOTL.ZG?format=json&per_page=60)

---

## License

This project was developed as a collaborative capstone project. Please contact the project team regarding reuse, distribution, or licensing.
# Bajeti Bora

> Make every shilling of your salary work harder.

Bajeti Bora is a web app that helps people in Kenya make their monthly income go further. Many people run short before the month ends because of rising prices, hidden borrowing fees, and no safety cushion. Bajeti Bora gives them simple tools to see where their money goes and to spend it better.

This repository holds the React frontend. The Flask backend and database are developed alongside it.

# Features

The frontend currently includes these pages and components:


# Bajeti Bora

> Make every shilling of your salary work harder.

Bajeti Bora is a web app that helps people in Kenya make their monthly income go further. Many people run short before the month ends because of rising prices, hidden borrowing fees, and no safety cushion. Bajeti Bora gives them simple tools to see where their money goes and to spend it better.

This repository holds the React frontend. The Flask backend and database are developed alongside it.

# Features

The frontend currently includes these pages and components:

# Page                                     What it does
Dashboard                   Shows key figures at a glance using stat cards
Inflation Calculator        Shows how rising prices affect the value of money
Trends                      Shows how prices change over time

Shared building blocks: a navigation bar, stat cards, a loading indicator, and an error message component.

# Tech Stack
React with Vite
Tailwind CSS for styling
React Router for page navigation
World Bank API (separate service, called through src/services/api.js)

# Getting Started
# Prerequisites
Node.js version 18 or newer
Git

# Installation

# 1. Clone the repository
git clone git@github.com:SDF-FTH18M6-Capstones/Bajeti-bora.git
cd Bajeti-bora

# 2. Install dependencies
npm install

# 3. Create your local environment file
cp .env.example .env

# 4. Start the development server
npm run dev

The app runs at http://localhost:5173.

# Environment Variables

The app reads its settings from a .env file. This file is private to your computer and is not committed to Git. The .env.example file lists every variable the app needs.

   # Variable	                          Description	                                 Example
`VITE_API_BASE_URL` | Base URL of the World Bank API, with no trailing slash  | `https://api.worldbank.org/v2` |

After you change .env, stop and restart npm run dev so the new values load.

# Available Scripts
# Command	               What it does
npm run dev	       Starts the development server
npm run build	   Creates a production build in dist/
npm run preview	   Previews the production build locally
npm run lint	   Checks the code for errors and style problems

# Project Structure

Bajeti-bora/
├── public/                 Static files
├── src/
│   ├── assets/             Images and icons
│   ├── components/         Reusable UI pieces (Navbar, StatCard, Loader, ErrorMessage)
│   ├── hooks/              Custom hooks (useFetch)
│   ├── pages/              Full pages (Dashboard, InflationCalculator, Trends)
│   ├── services/           API calls to the backend (api.js)
│   ├── App.jsx             Routes
│   ├── main.jsx            App entry point
│   ├── App.css
│   └── index.css
├── .env.example            Template for environment variables
├── index.html
├── package.json
└── vite.config.js
Team and Branches

Each person works on their own feature branch and opens a pull request into main.

# Member	        Branch	                                 Responsibility
Jeff	      feature/tailwind-and-routing	         Tailwind setup, App.jsx, main.jsx, useFetch hook
Abdi	      feature/dashboard-ui	                 Dashboard page, StatCard, Navbar
Yakin	      feature/calculator-ui	                 Inflation Calculator, Trends, Loader, ErrorMessage
Edgar	      feature/readme-and-qa	                 README, .env.example, testing and quality checks
Moha	      feature/api-service	                 API service (src/services/api.js)

# Workflow

Update your local main: git checkout main && git pull origin main
Switch to your branch: git checkout feature/your-branch
Make small, focused commits with clear messages
Push your branch: git push origin feature/your-branch
Open a pull request on GitHub and ask a teammate to review it
Merge into main only after the review and the quality checks pass

# Quality Checks (QA)
Before a pull request is merged, check that:

npm install and npm run dev work on a fresh clone
npm run lint reports no errors
npm run build finishes without errors
Every page opens from the navigation bar without a blank screen
The browser console shows no red errors
Pages look correct on a phone-sized screen and on a laptop
Project Documents
Problem statement, user stories, and sprint backlog are kept by the team in the project board.
License

# API used

https://api.worldbank.org/v2/country/KEN/indicator/FP.CPI.TOTL.ZG?format=json&per_page=60


# LIVE DEMO link

https://magical-brigadeiros-61557a.netlify.app/


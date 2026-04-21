tender-frontend/
├── app/                    # Next.js App Router
│   ├── tenders/            # Tender list page
│   │   └── page.js
│   ├── layout.js
│   └── page.js             # Landing page
├── components/             # UI Components (TenderCard, Navbar)
├── services/               # API Calls
│   └── api.js              # Axios instances (Backend se connect karne ke liye)
├── hooks/                  # Custom hooks (e.g., useFetchTenders)
├── public/                 # Assets
├── .env.local              # BACKEND_URL
└── package.json



backend
____________

tender-backend/
├── config/                 # MySQL Database connection (db.js)
├── models/                 # SQL Queries/Data Layer (tenderModel.js - Optional)
├── controllers/            # Request handling logic (tenderController.js)
├── routes/                 # API Endpoints (tenderRoutes.js)
├── services/               # Core Logic
│   ├── scraper.js          # Puppeteer logic (Bihar Portal scraping)
│   └── notifier.js         # Telegram/Email alert logic
├── jobs/                   # Automation
│   └── cronJobs.js         # node-cron setup (Schedule scraper)
├── utils/                  # Helper functions (date formatting, etc.)
├── app.js                  # Express app setup (Middleware, Route mapping)
├── server.js               # Entry point (Main Server jo app.js ko run karega)
├── .env                    # PORT, DB_HOST, DB_USER, TELEGRAM_TOKEN
└── package.json


tender-backend-python/
├── src/
│   ├── scraper/                # Scraping Logic
│   │   ├── __init__.py
│   │   └── bihar_scraper.py    # BeautifulSoup/Selenium code
│   ├── database/               # MongoDB Connection
│   │   └── db_config.py
│   ├── api/                    # API Endpoints (FastAPI ya Flask)
│   │   └── main.py             # Next.js isi ko call karega
│   ├── services/               # Notifications
│   │   └── telegram_bot.py
│   └── jobs/                   # Automation
│       └── scheduler.py        # APScheduler logic yahan rahega
├── .env                        # API Keys & DB URLs
├── requirements.txt            # Libraries: apscheduler, pymongo, requests
└── main.py                     # Entry point (Server + Scheduler start)
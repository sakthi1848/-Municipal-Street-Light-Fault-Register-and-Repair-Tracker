# 💡 Municipal Street Light Fault Register & Repair Tracker

A responsive municipal fault tracking web application for registering, searching, filtering, and monitoring street light complaints with live KPI cards and complaint detail popups.

## 🚀 Live Demo & Repository

- **Live URL:** https://sakthi1848.github.io/-Municipal-Street-Light-Fault-Register-and-Repair-Tracker/
- **Repository:** https://github.com/sakthi1848/-Municipal-Street-Light-Fault-Register-and-Repair-Tracker
- **Author Profile:** https://github.com/sakthi1848

## ✨ Key Features

- Live summary dashboard cards (Total, Pending, In Progress, Repaired)
- Real-time search by Fault ID, Pole ID, Street, or Fault Type
- Status and Ward dropdown filters with Escape key reset
- Detail popup showing Days Outstanding / Days Taken to Repair and related pole/street complaints
- Accessible mobile card layout and safe HTML rendering

## 📂 Files Included

| # | File | Type | Description |
| --- | --- | --- | --- |
| 1 | [index.html](https://github.com/sakthi1848/-Municipal-Street-Light-Fault-Register-and-Repair-Tracker/blob/main/index.html) | HTML5 | Dashboard layout, filters, data table, and detail modal |
| 2 | [style.css](https://github.com/sakthi1848/-Municipal-Street-Light-Fault-Register-and-Repair-Tracker/blob/main/style.css) | CSS3 | Responsive styles and mobile stacked-card layout |
| 3 | [script.js](https://github.com/sakthi1848/-Municipal-Street-Light-Fault-Register-and-Repair-Tracker/blob/main/script.js) | JavaScript | JSON loading, filtering, status badges, and modal logic |
| 4 | [data.json](https://github.com/sakthi1848/-Municipal-Street-Light-Fault-Register-and-Repair-Tracker/blob/main/data.json) | JSON | Sample dataset of 40 municipal street light fault records |

## 🛠️ Repository Structure

```text
-Municipal-Street-Light-Fault-Register-and-Repair-Tracker/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── index.html
├── style.css
├── script.js
├── data.json
└── README.md
```

## 💻 Local Preview

Because this app loads JSON data via `fetch()`, run a local HTTP server from the repository root:

```bash
npx serve .
# or with Python:
python -m http.server 8000
```

## ⚙️ Deployment

- **Entry Point (`index.html`):** Served automatically at the root URL.
- **GitHub Pages Workflow (`.github/workflows/deploy.yml`):** Automatically deploys the static site to GitHub Pages on every push to `main`.

## 📊 Data Schema & Edge Cases

| Field | Meaning | Values |
| --- | --- | --- |
| `fault_id` | Unique complaint ID | `F001`–`F040` |
| `pole_id` | Physical light pole ID | e.g. `P1001` |
| `ward` | Municipal ward | `Ward 1`–`Ward 6` |
| `street` | Street name | Text |
| `reported_date` | Report date | `YYYY-MM-DD` |
| `fault_type` | Issue category | Bulb Failure, Cable Fault, Fuse Problem, Pole Damage, Switch Failure, or `null` |
| `status` | Repair lifecycle state | `Pending`, `In Progress`, `Repaired` |
| `repaired_date` | Completion date | `YYYY-MM-DD` or `null` |

- Record `F017` tests missing `fault_type: null` fallback (`"Not Available"`).
- Record `F020` (`P9999`) tests empty related complaints handling.

## 👤 Author

- **Sakthivel S**
- **GitHub:** [@sakthi1848](https://github.com/sakthi1848)
- **Project Hub:** [Web Projects Showcase](https://sakthi1848.github.io/WebInterface---Projects/)
- **Department:** B.E. CSE — Cyber Security

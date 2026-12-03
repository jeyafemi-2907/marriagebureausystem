# MatrimonyHub - Marriage Bureau System

Frontend-only marriage bureau management system built with **HTML5, CSS3 and vanilla JavaScript**.
No database: data lives in JavaScript arrays and is saved in the browser with `localStorage`.

**Task:** WD-MAT-004 (Free Web Development Internship, Data Alcott Systems)
**Task link:** https://www.freeinternships.in/blog/
**Live site:** _add your Netlify URL here_
**Demo video:** _add your YouTube URL here_

## Features
- Dashboard with clients, active matches, open inquiries and success stories
- Multi-step client registration (personal, family, education and career, partner preferences) with validation
- Client directory with search, filters and status tracking; full profile view
- Matchmaking engine with a mutual compatibility score (age, religion, caste, education, location)
- Match tracker: send interest, accept or decline, mark married
- Inquiry management and internal messaging with simulated email notifications
- Success stories, reports (demographics, success rate) and CSV export
- Staff login/register (simulated), dark mode, responsive layout with mobile menu

## How the compatibility score works
Each client's preferences are checked against the other profile (age 30, religion 25, caste 15, education 15, location 15 points). The final score is the average of both directions, so a match must suit both sides.

## Run locally
Open `index.html` in a browser. Demo login: `staff@matrimonyhub.com` / `staff123`. All profiles are fictional sample data.

## Deploy
Drag this folder onto https://app.netlify.com/drop, or connect the GitHub repo to Netlify (no build command, publish directory `/`).

## Structure
```
index.html   page structure
style.css    styling and responsive rules
script.js    data, registration, matchmaking, messaging, reports
```

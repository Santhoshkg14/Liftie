# FitAI Calorie Tracker

A lightweight AI-assisted web app for calorie tracking and adaptive calorie targets.

## Features
- Daily calorie recommendation from profile data (Mifflin–St Jeor + activity + goal).
- Meal logging with live daily total and remaining calories.
- Adaptive feedback loop that calibrates recommendations from weekly outcomes.
- Local persistence via browser `localStorage`.

## Run locally
```bash
python3 -m http.server 8080
```
Then open <http://localhost:8080>.

## Run tests
```bash
npm test
```

## Notes
This is an educational estimator and not medical advice.

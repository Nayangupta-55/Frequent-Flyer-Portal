# Frequent Flyer Portal

A digital End-to-End Frequent Flyer Portal that replaces paper records and Excel sheets. Floor staff can look up members, add new ones, update point balances and remove accounts from any browser, including on a slow connection.

## Features

- **Member directory:** a table of members with their tier and points balance.
- **Search and filter:** search by name or email, and filter by tier (Blue, Silver, Gold, Platinum).
- **Add, edit and remove members:** one form handles both adding and editing.
- **Summary stats:** total members, total points held and Platinum member count.
- **Automatic tiers:** Blue (under 10,000 points), Silver (10,000+), Gold (25,000+), Platinum (50,000+).

## Edge-case handling (Unhappy Path)

| Scenario | Behaviour |
| --- | --- |
| Empty list or no search results | Shows a "No data found" message instead of a blank screen |
| Slow or spotty connection | Spinner and status message during every async call; buttons disable while saving |
| Failed load | Error message with a **Retry** button |
| Invalid or missing form data | Submission is blocked; bad fields turn red, get `aria-invalid` and an inline error message |
| XSS attempts | HTML tags and `javascript:` are stripped from text inputs before they reach state |

## Tech stack

- React 18 and Vite 5
- Vitest, React Testing Library and jsdom for tests
- ESLint 9 with React and React Hooks plugins (zero warnings allowed)

## Project structure

```
├── index.html
├── package.json
├── vite.config.js        # Vite and Vitest config
├── eslint.config.js
└── src/
    ├── main.jsx          # Entry point
    ├── App.jsx           # UI and state
    ├── api.js            # Simulated async backend (localStorage)
    ├── utils.js          # sanitize, validate, tierOf, track
    ├── styles.css        # Design tokens and styles
    ├── setupTests.js
    └── App.test.jsx      # Test suite
```

## Data layer

There is no real server yet. `src/api.js` stores members in `localStorage` and adds a 500 ms delay so loading states are visible. To connect a real backend, replace `fetchMembers`, `saveMember` and `removeMember` with HTTP calls that keep the same signatures. Nothing else needs to change.

## Nayan Gupta

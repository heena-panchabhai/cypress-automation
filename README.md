# Cypress Automation Suite

> End-to-end UI and API test automation — Contact List App & PokeAPI  
> Built with Cypress 15.13.1, Page Object Model, and CI/CD via GitHub Actions.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Prerequisites](#prerequisites)
5. [Installation](#installation)
6. [Running the Tests](#running-the-tests)
7. [Task 1 – Contact List UI Tests](#task-1--contact-list-ui-tests)
8. [Task 2 – PokeAPI Tests](#task-2--pokeapi-tests)
9. [Design Decisions](#design-decisions)
10. [CI/CD Pipeline](#cicd-pipeline)
11. [Test Reports](#test-reports)

---

## Project Overview

This repository contains two test suites:

| Suite | Type | Target |
|-------|------|--------|
| Task 1 | UI / E2E | https://thinking-tester-contact-list.herokuapp.com |
| Task 2 | API | https://pokeapi.co/api/v2 |

All tests run on **Chrome** and **Firefox** at both **Desktop** (1280x800) and **Mobile** (375x667) viewports. A GitHub Actions matrix executes every combination automatically on every push.

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| Cypress 15.13.1 | Test runner for UI and API tests (Windows ARM64 compatible) |
| Page Object Model | UI abstraction — selectors and actions separated from test logic |
| `cy.request()` | Native Cypress HTTP client for API tests and fast test setup |
| `@faker-js/faker` | Dynamic test data generation |
| `cypress-mochawesome-reporter` | HTML reports with embedded screenshots |
| GitHub Actions | CI/CD — matrix strategy across all browser/viewport combinations |

---

## Project Structure

```
cypress-automation/
├── cypress/
│   ├── e2e/
│   │   ├── task1/                      # UI tests – Contact List App
│   │   │   ├── 01-signup.cy.js         # Sign up feature
│   │   │   ├── 02-login.cy.js          # Login feature
│   │   │   ├── 03-multi-user.cy.js     # Register and login 5 users
│   │   │   ├── 04-edit-contact.cy.js   # Edit address details
│   │   │   ├── 05-delete-contact.cy.js # Delete contact
│   │   │   └── 06-return-to-list.cy.js # Return to contact list
│   │   └── task2/                      # API tests – PokeAPI
│   │       ├── 01-pokemon-list.cy.js   # GET /pokemon
│   │       └── 02-pokemon-details.cy.js# GET /pokemon/{id}
│   ├── fixtures/
│   │   ├── users.json
│   │   ├── contacts.json
│   │   └── pokemon.json
│   ├── support/
│   │   ├── commands.js                 # Custom Cypress commands
│   │   ├── e2e.js                      # Global setup hooks
│   │   └── page-objects/
│   │       ├── LoginPage.js
│   │       ├── SignUpPage.js
│   │       ├── ContactListPage.js
│   │       ├── AddContactPage.js
│   │       └── ContactDetailsPage.js
├── .github/
│   └── workflows/
│       └── ci.yml                      # GitHub Actions pipeline
├── cypress.config.js
├── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** v20, v22, or v24 (LTS recommended)
- **npm** v9+
- **Chrome** and/or **Firefox** installed locally for headed/interactive runs

Verify your setup:

```bash
node --version   # should be >= 20
npm --version    # should be >= 9
```

---

## Installation

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/cypress-automation-suite.git
cd cypress-automation-suite

# 2. Install all dependencies (including Cypress binary)
npm install
```

This repository uses Cypress 15.13.1, which supports Windows ARM64.
Cypress will download its binary automatically during `npm install`.

---

## Running the Tests

### Open Cypress (interactive / headed mode)

```bash
npm run cy:open
```

Use this during development. You can select a browser, watch tests run in real time, and use the Cypress time-travel debugger.

### Run all tests headlessly

```bash
npm run cy:run
```

### Run by browser

```bash
npm run cy:run:chrome
npm run cy:run:firefox
```

### Run by task

```bash
npm run cy:run:task1    # Contact List UI tests
npm run cy:run:task2    # PokeAPI API tests
```

### Run by viewport

```bash
npm run cy:run:all:desktop:chrome    # Desktop (1280x800) + Chrome
npm run cy:run:all:mobile:chrome     # Mobile  (375x667)  + Chrome
npm run cy:run:all:desktop:firefox   # Desktop + Firefox
npm run cy:run:all:mobile:firefox    # Mobile  + Firefox
```

### Run Task 1 on a specific browser

```bash
npm run cy:run:task1:chrome
npm run cy:run:task1:firefox
```

### Full matrix — run all 4 combinations manually

```bash
npx cypress run --browser chrome  --env viewport=desktop
npx cypress run --browser chrome  --env viewport=mobile
npx cypress run --browser firefox --env viewport=desktop
npx cypress run --browser firefox --env viewport=mobile
```

---

## Task 1 – Contact List UI Tests

**Base URL:** `https://thinking-tester-contact-list.herokuapp.com`

### Features Covered

| Spec File | Feature | Key Scenarios |
|-----------|---------|---------------|
| `01-signup.cy.js` | Sign Up | Successful registration + redirect, post-signup login, required-field validation for all fields, duplicate email error, Cancel navigation, sign-up link from login |
| `02-login.cy.js` | Login | Valid credentials, session persists on reload, wrong password, non-existent email, empty fields, invalid email format, logout redirect, post-logout auth guard |
| `03-multi-user.cy.js` | 5 Users | Registers 5 uniquely-named users sequentially via UI, asserts Contact List redirect after each, logs in with each user, cross-credential security check |
| `04-edit-contact.cy.js` | Edit Address | Updates all 6 address fields, persists after navigate-away-and-back, Cancel discards changes, non-address fields remain untouched |
| `05-delete-contact.cy.js` | Delete Contact | Deletion via confirm dialog, list empties, redirects to Contact List, Cancel preserves contact, bulk delete of 3 contacts |
| `06-return-to-list.cy.js` | Return to List | Return button from Details, Cancel from Add Contact, list integrity after 3 navigate-in/out cycles |

### Architectural Highlights

**Page Object Model (POM)**

Every page has a dedicated class in `cypress/support/page-objects/`. Selectors and user actions live in the POM; assertions and flow logic live in the spec. When a selector changes, only one file changes.

```
LoginPage.js           → email, password, submit, error selectors + login() action
SignUpPage.js          → form fields + signUp() action
ContactListPage.js     → table, rows, add button + assertContactExists()
AddContactPage.js      → all form fields + fillForm()
ContactDetailsPage.js  → edit, delete, return buttons + updateAddressFields()
```

**API-accelerated test setup**

Test *setup* (login, create contact, teardown) uses `cy.request()` against the REST API directly — no UI clicks. Only the actions *under test* go through the UI. This keeps suites fast and decoupled.

```js
// Fast setup in beforeEach — no UI involvement
cy.loginViaAPI(owner.email, owner.password);
cy.deleteAllContactsViaAPI();
cy.createContactViaAPI(contact);
cy.goToContactList();

// Then test the UI action you actually care about
ContactListPage.clickContact(0);
ContactDetailsPage.clickEdit();
// ...
```

**Dynamic email generation**

The app rejects duplicate emails. Every test run generates emails with `Date.now()` embedded, preventing registration collisions across runs — including parallel CI executions.

---

## Task 2 – PokeAPI Tests

**Base URL:** `https://pokeapi.co/api/v2`

### `01-pokemon-list.cy.js` — `GET /pokemon`

| Category | What is tested |
|----------|---------------|
| Response contract | HTTP 200, JSON content-type, all required top-level keys |
| Default pagination | 20 results, count > 1000, `next` present, `previous` is null |
| Item schema | Every item has `name` (string) and `url` (string), first item is bulbasaur, all IDs are unique numbers |
| Custom parameters | `?limit=5` returns 5, `?offset=20` returns correct offset, `previous` appears when offset > 0, empty results beyond total count |
| Edge cases | `limit=1`, `limit=100` |

### `02-pokemon-details.cy.js` — `GET /pokemon/{id}` for IDs 1, 25, 15

For each Pokémon a shared schema validator plus individual data assertions run:

| Assertion | Bulbasaur (1) | Pikachu (25) | Beedrill (15) |
|-----------|:---:|:---:|:---:|
| HTTP 200 | ✅ | ✅ | ✅ |
| Full schema (abilities, stats, types, moves, sprites, species) | ✅ | ✅ | ✅ |
| `id` | 1 | 25 | 15 |
| `name` | bulbasaur | pikachu | beedrill |
| `base_experience` | 64 | 112 | 178 |
| `height` | 7 | 4 | 10 |
| `weight` | 69 | 60 | 295 |
| Primary type | grass | electric | bug |
| Secondary type | poison | — (single-type) | poison |
| HP base stat | 45 | 35 | 65 |
| Sprite URL format | ✅ | ✅ | ✅ |
| Species link correct | ✅ | ✅ | ✅ |

**Cross-ID and error-handling tests:**
- All three Pokémon have distinct names
- `/pokemon/1` and `/pokemon/bulbasaur` return identical data
- List endpoint URLs resolve to correct detail endpoints
- 404 returned for non-existent ID (999999)
- 404 returned for non-existent name

---

## Design Decisions

### Why API login for test setup?

Logging in through the UI for every authenticated test is slow and fragile. `cy.request()` hits the login endpoint and stores the JWT in `localStorage` in milliseconds, achieving an identical authenticated state. This follows the official Cypress best-practice guidance: *"Do not use the UI to build up state."*

### Why Page Object Model?

POM keeps all selectors in one place per page. When the app's HTML changes, only one file changes — not a dozen specs. It also makes specs more readable: `ContactDetailsPage.clickEdit()` is clearer than `cy.get('#edit-contact').click()` scattered throughout tests.

### Why `beforeEach` teardown + fresh data rather than shared state?

Shared state makes tests order-dependent. If test 3 fails, tests 4–10 may fail too — for the wrong reason. Independent setup means every test starts from a guaranteed known state and can run in isolation, in any order.

### Why a shared `validatePokemonSchema` function in Task 2?

The structural contract (abilities array, 6 stats, types, moves, sprites) is identical for all three Pokémon. Extracting it into a shared validator eliminates ~60 lines of duplication. A schema change requires editing exactly one function.

### Why `Date.now()` in email addresses?

The API returns a 400 error for already-registered emails. Embedding a timestamp in test emails ensures each run creates fresh accounts that won't collide — even when two CI pipelines run simultaneously.

---

## CI/CD Pipeline

`.github/workflows/ci.yml` runs a 2×2 matrix on every push and pull request:

|  | Chrome | Firefox |
|---|:---:|:---:|
| **Desktop** (1280×800) | ✅ | ✅ |
| **Mobile** (375×667) | ✅ | ✅ |

Each job:
1. Checks out the repository
2. Sets up Node.js 20 with npm cache
3. Runs `npm ci` (clean install)
4. Executes Cypress with the correct browser and viewport env flag
5. Uploads screenshots on failure (7-day retention)
6. Uploads videos always (7-day retention)
7. Uploads HTML reports always (14-day retention)

---

## Test Reports

`cypress-mochawesome-reporter` generates an HTML report after every run.

```bash
# After any npm run cy:run* command, open:
open cypress/reports/index.html
```

The report includes pass/fail status, test duration, error messages, and embedded failure screenshots.

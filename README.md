# Digital Tower Grogol — Employee Management Backoffice

A modern, responsive Employee Management Backoffice web application built with **Angular 22**, standalone components, Angular Signals, Reactive Forms, and SCSS.

## Overview

Digital Tower Grogol Employee Management provides a clean HR backoffice interface for managing employee directory records entirely on the client side using realistic dummy data (120 pre-seeded employee records) with zero backend dependencies.

## Features

- **Authentication & Route Protection (`/login`)**
  - Client-side login with required field validation, password visibility toggle, and error notifications for invalid credentials.
  - Route guards (`authGuard` & `guestGuard`) preventing unauthorized access to protected routes.
  - Persistent session via `sessionStorage` with a one-click **Sign Out** action.
- **Employee List (`/employees`)**
  - Pre-populated with **120 realistic, non-repetitive dummy employee records**.
  - **Combined AND Search**: Filter by **Name / Username**, **Email Address**, and **Group** simultaneously using strict `AND` logic, with a **Reset Filters** control and empty-result state.
  - **Multi-column Sorting**: Ascending/descending sorting on Employee Name, Email, Group, Basic Salary, and Status with clear directional indicators.
  - **Configurable Pagination**: Choose `10`, `25`, `50`, or `100` records per page with range summaries and safe page resets when filters change.
  - **Action Controls**: **View** opens Employee Detail; **Edit** triggers a yellow warning notification; **Delete** triggers a red danger notification (dummy actions per specification).
  - **State Preservation**: Search criteria, active sorting, page number, and page size remain intact when returning from Employee Detail.
- **Add Employee (`/employees/add`)**
  - Complete reactive form covering all 9 mandatory attributes: `username`, `firstName`, `lastName`, `email`, `birthDate`, `basicSalary`, `status`, `group`, and `description` (datetime).
  - Strict email format validation, numeric-only `basicSalary` validation with live IDR preview, and `birthDate` datetime picker rejecting future dates.
  - Custom **Searchable Group Dropdown** featuring a live search textbox above 10 dummy group options.
  - **Save** validates and adds the employee to the application store with a green success notification; **Cancel** returns to the list without saving.
- **Employee Detail (`/employees/:id`)**
  - Displays all employee attributes with deterministic Indonesian Rupiah formatting (`Rp 12.500.000,00`) and consistent date/time formatting.
  - **OK** button returns to the Employee List with all previous search and pagination state preserved.
- **Responsive Design**
  - Tailored layouts for **Desktop**, **Tablet**, and **Mobile** (including a dedicated mobile card view and collapsible navigation drawer).

## Technology Stack

- **Framework**: Angular `^22.3.0` (Standalone Components, Signals, Reactive Forms, Lazy-Loaded Routes)
- **Language**: TypeScript `~6.0.2`
- **Styling**: SCSS with CSS Custom Properties (Design Tokens)
- **Testing**: Vitest `^5.0.0` via `@angular/build:unit-test`
- **Build Tool**: Angular CLI `^22.3.2` (`@angular/build:application`)

## Prerequisites & Environment

- **Node.js**: `v22+` or `v24+` (developed and verified on Node.js `v24.21.0`)
- **npm**: `v10+` (verified on npm `11.19.0`)
- **Browser**: Any modern evergreen browser (Chrome, Edge, Firefox, Safari)

## Installation

```bash
git clone <repository-url>
cd employee-management-backoffice
npm install
```

## Running Locally

Start the development server:

```bash
npm start
```

Open your browser and navigate to:

```text
http://localhost:4200
```

## Building for Production

```bash
npm run build
```

Production build artifacts are generated in `dist/employee-management-backoffice/`.

## Running Unit Tests

```bash
npm test -- --watch=false
```

## Demo Login Credentials

Use the following hardcoded credentials on the Login page:

| Field    | Value       |
| -------- | ----------- |
| Username | `admin`     |
| Password | `Admin123!` |

## Project Structure

```text
src/
├── app/
│   ├── core/
│   │   ├── data/
│   │   │   └── dummy-employees.ts        # Deterministic 120-record employee generator
│   │   ├── guards/
│   │   │   └── auth.guard.ts             # Protected & guest route guards
│   │   ├── models/
│   │   │   └── employee.model.ts         # Employee interfaces, statuses, 10 groups
│   │   ├── pipes/
│   │   │   ├── date-time-format.pipe.ts  # Consistent date/time formatting
│   │   │   └── idr-currency.pipe.ts      # Indonesian Rupiah formatter (Rp xx.xxx,xx)
│   │   ├── services/
│   │   │   ├── auth.service.ts           # Client-side authentication state
│   │   │   ├── employee-state.service.ts # Signal-based store & list state preservation
│   │   │   └── notification.service.ts   # Toast notification queue
│   │   └── validators/
│   │       └── employee.validators.ts    # Strict email, non-future date, numeric salary
│   ├── features/
│   │   ├── auth/login/                   # Page 1: Login Page
│   │   └── employees/
│   │       ├── employee-list/            # Page 2: Employee List Page
│   │       ├── employee-add/             # Page 3: Add Employee Page
│   │       └── employee-detail/          # Page 4: Employee Detail Page
│   ├── shared/components/
│   │   ├── app-shell/                    # Responsive navigation shell & Sign Out
│   │   ├── searchable-select/            # Searchable Group dropdown (ControlValueAccessor)
│   │   └── toast-container/              # Color-coded toast notifications
│   ├── app.config.ts
│   ├── app.routes.ts
│   └── app.ts
├── styles/
│   └── _tokens.scss                      # Design system tokens
├── styles.scss                           # Global styles & reusable primitives
└── index.html
```

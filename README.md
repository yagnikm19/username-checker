# Username Checker

A real-time username availability checker built with Angular 21, featuring reactive forms, async validation, and mock API integration.

## Features

- Real-time username availability checking
- Async validation to prevent duplicate saved usernames
- Reactive state management with RxJS
- Mock API interceptor for development
- Form validation with user feedback
- Responsive UI with state indicators

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm 11.6.2+

### Installation
```bash
npm install
```

### Development Server
```bash
npm start
```
Navigate to `http://localhost:4200/`

### Build
```bash
npm run build
```

### Testing
```bash
npm test
```

## Architecture Decisions

### 1. State Management: RxJS Observables
**Decision:** Used RxJS operators (switchMap, takeUntil) instead of a state management library (NgRx, Akita).

**Rationale:**
- **Simplicity:** For a single-component application, RxJS provides sufficient reactive state management without the overhead of a full state library
- **Built-in:** RxJS is already included with Angular, avoiding additional dependencies
- **Reactive Forms Integration:** Seamless integration with Angular's reactive forms valueChanges observable
- **Scalability:** If the app grows, migration to NgRx would be straightforward as the reactive patterns are already established

**Implementation:**
- `switchMap` cancels previous API calls when user types, preventing race conditions
- `takeUntil` with destroy$ subject ensures proper cleanup and prevents memory leaks
- Local component state (`uiState`, `checkResult`) for UI-specific concerns

### 2. Form Validation: Reactive Forms with Async Validators
**Decision:** Used Angular Reactive Forms with custom async validators.

**Rationale:**
- **Type Safety:** Reactive forms provide better TypeScript support than template-driven forms
- **Testability:** Easier to unit test form logic in isolation
- **Async Validation:** Built-in support for async validators to check duplicate saved usernames
- **Separation of Concerns:** Form logic separated from template, improving maintainability

**Implementation:**
- Synchronous validators: required, minLength(3)
- Async validator: `duplicateSavedUsernameValidator` checks against saved usernames
- Global error handling for API failures separate from field validation

### 3. API Layer: HTTP Interceptor for Mocking
**Decision:** Implemented MockApiInterceptor instead of using a separate mock server or in-memory database.

**Rationale:**
- **Zero Configuration:** No external mock server setup required
- **Development Speed:** Instant API responses with configurable delays
- **Easy Transition:** Simply remove interceptor when connecting to real backend
- **Realistic Behavior:** Simulates network delays and maintains state during session

**Implementation:**
- Intercepts `/api/username/*` endpoints
- Maintains in-memory state for saved usernames
- Simulates 500-1000ms network latency
- Returns realistic response structures

### 4. Component Architecture: Smart Component Pattern
**Decision:** Single smart component (UsernameChecker) handling both logic and presentation.

**Rationale:**
- **Appropriate Complexity:** For a single-feature app, splitting into smart/dumb components would be over-engineering
- **Cohesion:** All username checking logic is cohesive and belongs together
- **Future Refactoring:** If UI grows complex, extraction to presentational components would be straightforward

**Implementation:**
- Component manages form state, API calls, and UI state
- Service layer (UsernameService) handles HTTP communication
- Clear separation between business logic (service) and presentation logic (component)

### 5. Change Detection: OnPush Strategy with Manual Marking
**Decision:** Used ChangeDetectorRef.markForCheck() for explicit change detection.

**Rationale:**
- **Performance:** Reduces unnecessary change detection cycles
- **Control:** Explicit control over when UI updates occur
- **Async Operations:** Ensures UI updates after async operations complete

**Implementation:**
- Manual `cdr.markForCheck()` after state changes in observables
- Prevents stale UI when async operations complete

### 6. Service Design: Singleton with Local Cache
**Decision:** UsernameService maintains local cache of saved usernames.

**Rationale:**
- **Performance:** Reduces redundant API calls for duplicate checking
- **Consistency:** Single source of truth for saved usernames during session
- **Offline Fallback:** Graceful degradation if API fails

**Implementation:**
- Loads saved usernames on service initialization
- Updates cache on successful save operations
- Provides synchronous `isUsernameSaved()` method for instant validation

### 7. Error Handling: Dual-Level Strategy
**Decision:** Separate field-level validation errors and global API errors.

**Rationale:**
- **User Experience:** Clear distinction between input errors and system errors
- **Accessibility:** Screen readers can announce different error types appropriately
- **Flexibility:** Field errors don't block form interaction, global errors provide context

**Implementation:**
- Field validation errors: displayed inline below input
- Global errors: displayed prominently at top of form
- API errors caught and converted to user-friendly messages

### 8. UI State Management: Explicit State Machine
**Decision:** Defined explicit UIState type ('idle' | 'checking' | 'available' | 'taken').

**Rationale:**
- **Type Safety:** TypeScript ensures only valid states are used
- **Clarity:** Explicit states make component behavior predictable
- **Maintainability:** Easy to add new states or modify state transitions
- **Debugging:** Clear state values in DevTools

**Implementation:**
- Single `uiState` property drives UI rendering
- State transitions clearly defined in observable pipeline
- Template uses *ngIf with state checks for conditional rendering

## Project Structure

```
src/app/
├── components/
│   └── username-checker/     # Main feature component
├── services/
│   └── username.service.ts   # API communication & caching
├── interceptors/
│   └── mock-api.interceptor.ts  # Development mock API
└── app.config.ts             # Application configuration
```

## Technology Stack

- **Framework:** Angular 21 (standalone components)
- **Reactive Programming:** RxJS 7.8
- **Forms:** Angular Reactive Forms
- **HTTP:** Angular HttpClient
- **Testing:** Vitest 4.0
- **Language:** TypeScript 5.9

## Future Enhancements

- Add debounce to reduce API calls during typing
- Implement persistent storage (localStorage/backend)
- Add username history/management view
- Migrate to NgRx if state complexity increases
- Add E2E tests with Playwright
- Implement real backend API integration
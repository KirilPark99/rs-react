# Decision log — Weather Dashboard (Task 1)

## Search form and weather lookup

- **Did:** Added a city search form with a °C/°F selector. Submitting the form looks up the city's coordinates and then fetches its current weather. The UI shows a loading indicator, the result, or an error message.
- **Decision & justification:** The form values and the submitted query are kept separate. Editing the form does not start a new request or change the units of the displayed result.
- **Concepts explained:** Controlled inputs, `useEffect` dependencies, and cancelling stale requests with `AbortController`.

## Saved cities

- **Did:** Added controls to save, remove, and refresh individual cities. Cities are deduplicated by ID. Refresh uses the saved coordinates and units, and a failed request leaves the last successful weather result visible.
- **Options considered:** `useState` with pure list functions, or `useReducer` with separate actions.
- **Decision & justification:** The implementation keeps `useState` and moves add, remove, and update operations into `savedLocations.ts`, where they can be tested without React. The personal rationale for choosing `useState` has not yet been recorded.
- **Concepts explained:** Updating a list by ID without mutating the original array, and keeping request state separate for each city.

## Local storage

- **Did:** Added `useLocalStorage` to restore saved cities and their last successful weather results after a reload. The hook handles invalid stored data and reports write failures.
- **Options considered:** Read and write storage directly in `App`, or move that logic into a custom hook.
- **Decision & justification:** Reading, validation, and writing are handled by `useLocalStorage`. Saved records use the `idle` status; loading and errors stay in the city component because an in-flight request does not survive a reload. The personal rationale for extracting the hook has not yet been recorded.
- **Concepts explained:** The difference between data that should survive a reload and temporary UI state.

## Error handling and tests

- **Did:** Added an `ErrorBoundary` with fallback UI, error logging, and a demo button. Added tests for search, persistence after a reload, refreshing one city, the storage hook, and pure list operations.
- **Options considered:** Test user actions and visible results, or assert directly on internal component state.
- **Decision & justification:** UI tests check what the user sees: temperatures, error messages, and saved cities. List rules are tested separately, and network responses are mocked. The personal rationale for choosing these test scenarios has not yet been recorded.
- **Concepts explained:** Render errors in child components, mocked network responses, and the difference between UI tests and pure function tests.
- **Verification:** All 11 tests passed. Statement coverage was 94.16%.
- **TODO:** Record the remaining personal rationales, deploy and verify the public build, capture a screenshot, and open a PR targeting `functional-components`.

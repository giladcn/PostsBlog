# AI Coding Agent Instructions

## Project Overview

This is an Angular 21 blog/posts management application with a standalone component architecture. It uses standalone components (not NgModules) and includes Server-Side Rendering (SSR) support via `@angular/ssr`. The app manages blog posts with create operations and fetches from a backend API.

**Key Tech Stack:**
- Angular 21 (latest, using standalone components exclusively)
- TypeScript 5.9 with strict mode enabled
- Vitest for unit testing
- Express 5.1 for SSR server
- RxJS for reactive operations
- SCSS for styling (configured with Prettier)

## Architecture Patterns

### Component Structure

- **Standalone Components:** All components use `@Component({ imports: [...], standalone: true/false })`. `BlogComponent` is non-standalone (legacy), others are standalone.
- **Root Component:** `App` in `src/app/app.ts` uses `RouterOutlet` for routing and signal-based state (`signal('posts')`)
- **Feature Components:** `BlogComponent` in `src/app/blog/` handles post creation/display

### Data Flow

1. **Service Layer** (`blog.service.ts`):
   - Singleton service (`providedIn: 'root'`)
   - `getPosts()` - fetches from `http://localhost:5177/api/posts`
   - `createPost(post: BlogPost)` - creates new post
   - Error handling via `catchError(err => of(err))`

2. **Components** consume via:
   - Constructor DI: `constructor(private blogService: BlogService, private formBuilder: FormBuilder)`
   - Subscriptions managed with `Subscription` lifecycle hooks (`OnInit`, `OnDestroy`)
   - Form state via reactive `FormGroup` (FormBuilder pattern)

### Type System

- **BlogPost Type** in `blog.utils.ts` (exported):
  ```typescript
  type BlogPost = 
    Record<'id', number> &
    Record<'active', boolean> &
    Record<'title' | 'description' | 'content', string>
  ```
- **Validation Regex:** `CHARS_AND_DIGITS` pattern accepts Hebrew letters (א-ת), English, numbers, and specific punctuation
- Strict TypeScript enabled: no `any` without justification, strict null checks enforced

### Configuration

- **API URL:** `apiUrl = 'http://localhost:5177/api/posts'` (hardcoded in `blog.utils.ts` - should be environment-based)
- **Routes:** Currently empty in `app.routes.ts` - extend this as features are added
- **App Config:** `app.config.ts` provides `ApplicationConfig` with client hydration and event replay for SSR

## Development Workflows

### Build & Run Commands

```bash
npm start          # ng serve (dev server on :4200)
npm build          # Production build to dist/
npm watch          # Watch mode build
npm test           # Vitest unit tests
npm run serve:ssr:posts  # Run SSR-enabled server from dist/
```

### Project-Specific Patterns

1. **Form Handling:** 
   - Use `FormBuilder.group()` with validators
   - Access fields via getters: `get title(): AbstractControl | null { return this.form?.get('title'); }`
   - Validation patterns use `CHARS_AND_DIGITS` from `blog.utils.ts`

2. **Subscription Management:**
   - Always implement `OnDestroy` with `this.subscriptions.unsubscribe()`
   - Use Subscription aggregation pattern: `subscriptions: Subscription = new Subscription(); this.subscriptions.add(...)`

3. **Async Operations:**
   - Component uses `.toPromise()` to convert Observable to Promise (see `createPost()`)
   - Services return Observables; components decide RxJS vs Promise consumption

4. **Component Styling:**
   - Default: SCSS with `styleUrls: ['./blog.component.scss']`
   - Global styles in `src/styles.scss`

## Critical Integration Points

- **HttpClient:** Must be provided in app config (currently missing - check `app.config.ts` for `provideHttpClient()`)
- **Backend URL:** External API at `http://localhost:5177/api/posts` (ensure backend is running)
- **FormBuilder:** Required for reactive forms (imported from `@angular/forms`)
- **SSR Files:** `src/main.server.ts`, `src/server.ts`, `src/app.config.server.ts` - handle server-side rendering logic

## Common Pitfalls to Avoid

1. **Missing HttpClient Provider:** The app uses HttpClient but `app.config.ts` doesn't provide it - will cause runtime errors
2. **Hard-coded API URL:** `blog.utils.ts` hardcodes `apiUrl` - should use environment variables
3. **Error Handling:** `catchError(err => of(err))` swallows errors and returns them as data - should distinguish error vs data responses
4. **Mixed Component Patterns:** `BlogComponent` is non-standalone; maintain consistency
5. **No Routing Yet:** `app.routes.ts` is empty - new features should be added here

## File Location Reference

- **Services:** `src/app/*.service.ts`
- **Utilities:** `src/app/*.utils.ts` (types, constants, validators)
- **Components:** `src/app/*/` (each in own folder)
- **Styles:** Global in `src/styles.scss`, component-scoped SCSS
- **Config:** `src/app/app.config.ts`, `angular.json`

---

**Last Updated:** December 2025 | **Angular Version:** 21.0.0

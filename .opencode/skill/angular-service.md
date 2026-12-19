---
name: "angular-service"
description: "Use when creating or modifying Angular services - follows Angular 22+ best practices with inject(), signals, and modern patterns"
---

# Angular Service Skill

## Modern Service Template (Angular 22+)

```typescript
import { Injectable, inject, signal, computed, effect } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PokemonService {
  // Inject dependencies (Angular 15+)
  private readonly http = inject(HttpClient);
  
  // Private state signals
  private readonly _pokemonCache = signal<Map<string, Pokemon>>(new Map());
  private readonly _loading = signal<Set<string>>(new Set());
  private readonly _error = signal<string | null>(null);

  // Public readonly computed signals
  readonly pokemonCache = this._pokemonCache.asReadonly();
  readonly isLoading = computed(() => this._loading().size > 0);
  readonly loadingKeys = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  // Computed: cached pokemon list
  readonly cachedPokemon = computed(() => 
    Array.from(this._pokemonCache().values())
  );

  constructor() {
    // Effect for side effects (logging, persistence)
    effect(() => {
      const cache = this._pokemonCache();
      if (cache.size > 0) {
        console.debug(`Cache updated: ${cache.size} pokemon`);
      }
    });
  }

  // Modern API method with proper error handling
  getPokemon(name: string): Observable<Pokemon> {
    // Check cache first
    const cached = this._pokemonCache()[name];
    if (cached) {
      return of(cached);
    }

    this._loading.update(set => new Set(set).add(name));
    this._error.set(null);

    return this.http.get<Pokemon>(`${environment.url}pokemon/${name}`).pipe(
      tap(pokemon => {
        this._pokemonCache.update(map => new Map(map).set(name, pokemon));
      }),
      catchError(err => {
        this._error.set(`Failed to load ${name}: ${err.message}`);
        return throwError(() => err);
      }),
      finalize(() => {
        this._loading.update(set => {
          const next = new Set(set);
          next.delete(name);
          return next;
        });
      })
    );
  }

  // Batch loading with signals
  loadPokemonBatch(names: string[]): void {
    names.forEach(name => this.getPokemon(name).subscribe());
  }

  // Clear cache
  clearCache(): void {
    this._pokemonCache.set(new Map());
  }
}
```

## Service Patterns

### 1. State Management with Signals

```typescript
@Injectable({ providedIn: 'root' })
export class UiStateService {
  // Private mutable state
  private readonly _sidebarOpen = signal(true);
  private readonly _theme = signal<'light' | 'dark'>('light');
  private readonly _notifications = signal<Notification[]>([]);

  // Public readonly access
  readonly sidebarOpen = this._sidebarOpen.asReadonly();
  readonly theme = this._theme.asReadonly();
  readonly notifications = this._notifications.asReadonly();

  // Computed derived state
  readonly unreadCount = computed(() => 
    this._notifications().filter(n => !n.read).length
  );

  // Methods mutate private state
  toggleSidebar(): void {
    this._sidebarOpen.update(v => !v);
  }

  setTheme(theme: 'light' | 'dark'): void {
    this._theme.set(theme);
    document.documentElement.setAttribute('data-theme', theme);
  }

  addNotification(notification: Omit<Notification, 'id'>): void {
    const id = crypto.randomUUID();
    this._notifications.update(arr => [...arr, { ...notification, id }]);
    
    // Auto-remove after 5s
    setTimeout(() => this.removeNotification(id), 5000);
  }

  removeNotification(id: string): void {
    this._notifications.update(arr => arr.filter(n => n.id !== id));
  }
}
```

### 2. Async Data with Resource (Angular 22+ Experimental)

```typescript
import { Injectable, inject, resource, rxResource } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class PokemonResourceService {
  private readonly http = inject(HttpClient);

  // rxResource for Observable-based resources
  readonly pokemonList = rxResource({
    params: () => ({ limit: 20, offset: 0 }),
    stream: ({ params }) => this.http.get<PokemonListResponse>(
      `${environment.url}pokemon`,
      { params: new HttpParams()
        .set('limit', params.limit)
        .set('offset', params.offset) }
    )
  });

  // resource for Promise-based (or custom)
  readonly pokemonDetail = rxResource({
    params: (name: string) => ({ name }),
    stream: ({ params }) => this.http.get<Pokemon>(
      `${environment.url}pokemon/${params.name}`
    )
  });

  // Usage in component:
  // service.pokemonDetail.value() // current value
  // service.pokemonDetail.isLoading() // loading state
  // service.pokemonDetail.error() // error state
  // service.pokemonDetail.reload() // refresh
}
```

### 3. Local Storage Persistence

```typescript
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly STORAGE_KEY = 'pokedex-settings';
  
  private readonly _settings = signal<Settings>(() => {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    return stored ? JSON.parse(stored) : defaultSettings;
  });

  readonly settings = this._settings.asReadonly();

  // Effect to persist changes
  private readonly persistEffect = effect(() => {
    const settings = this._settings();
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(settings));
  });

  updateSettings(partial: Partial<Settings>): void {
    this._settings.update(current => ({ ...current, ...partial }));
  }

  reset(): void {
    this._settings.set(defaultSettings);
  }
}
```

### 4. HTTP Interceptor Alternative (Functional)

```typescript
// app.config.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor, loggingInterceptor, errorInterceptor } from './interceptors';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([
        loggingInterceptor,
        authInterceptor,
        errorInterceptor
      ])
    )
  ]
};

// interceptors.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token();
  
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }
  return next(req);
};

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const start = performance.now();
  return next(req).pipe(
    tap({
      next: () => console.log(`${req.method} ${req.url} - ${performance.now() - start}ms`),
      error: err => console.error(`${req.method} ${req.url} failed`, err)
    })
  );
};
```

## Testing Services

```typescript
// pokemon.service.spec.ts
import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { PokemonService } from './pokemon.service';
import { environment } from '../../environments/environment';

describe('PokemonService', () => {
  let service: PokemonService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PokemonService,
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(PokemonService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should fetch pokemon and cache it', () => {
    const mockPokemon = { id: 25, name: 'pikachu', ... };
    
    service.getPokemon('pikachu').subscribe(pokemon => {
      expect(pokemon).toEqual(mockPokemon);
    });

    const req = httpMock.expectOne(`${environment.url}pokemon/pikachu`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPokemon);

    // Second call should use cache (no HTTP request)
    service.getPokemon('pikachu').subscribe(pokemon => {
      expect(pokemon).toEqual(mockPokemon);
    });
    httpMock.expectNone(`${environment.url}pokemon/pikachu`);
  });

  it('should handle errors', () => {
    service.getPokemon('invalid').subscribe({
      error: err => expect(err.status).toBe(404)
    });

    const req = httpMock.expectOne(`${environment.url}pokemon/invalid`);
    req.flush('Not found', { status: 404, statusText: 'Not Found' });
  });
});
```

## Dependency Injection Patterns

```typescript
// Hierarchical injection
@Component({
  providers: [PokemonService] // New instance per component tree
})
export class PokemonPageComponent {}

// Platform-wide (default)
@Injectable({ providedIn: 'root' })
export class GlobalService {}

// Module-level (lazy loaded)
@Injectable({ providedIn: 'lazy-module' })
export class FeatureService {}

// Factory provider
export const POKEMON_API_CONFIG = new InjectionToken<ApiConfig>('pokemon.api.config');

@Injectable({ providedIn: 'root' })
export class PokemonService {
  constructor(@Inject(POKEMON_API_CONFIG) private config: ApiConfig) {}
}

// Provide in config
export const appConfig: ApplicationConfig = {
  providers: [
    { provide: POKEMON_API_CONFIG, useValue: { baseUrl: '/api' } }
  ]
};
```
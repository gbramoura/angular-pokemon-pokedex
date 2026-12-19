---
name: "angular-pokemon-pokedex"
description: "Use when working on the Angular Pokemon Pokedex project - knows project structure, conventions, API patterns, and component architecture"
---

# Angular Pokemon Pokedex Skill

## Project Overview

This is an Angular 22+ Pokédex application that fetches data from [PokeAPI](https://pokeapi.co). It displays Pokemon lists, details, stats, evolutions, and type charts.

## Tech Stack

- **Angular**: 22.3.2 (standalone components)
- **TypeScript**: ~6.0.0
- **Angular Material**: 22.3.2
- **RxJS**: ~7.5.0
- **SCSS**: For styling (configured in angular.json)
- **PokeAPI**: https://pokeapi.co/api/v2/

## Project Structure

```
src/
├── app/
│   ├── components/          # Shared components (loader, breadcrumbs)
│   ├── pages/
│   │   ├── pokemon/         # Pokemon detail page (lazy loaded)
│   │   │   ├── pokemon-*-card/  # Feature cards (image, details, stats, types, evolution, forms)
│   │   │   └── pokemon.component.ts
│   │   └── pokemons/        # Pokemon list page (lazy loaded)
│   │       └── pokemon-card/    # Pokemon card component
│   ├── services/
│   │   ├── http.service.ts      # API calls with error handling
│   │   ├── pokemon.service.ts   # Pokemon formatting utilities
│   │   └── pokemon-formatting.service.ts
│   ├── pipes/               # Custom pipes (capitalizeAllText)
│   ├── interfaces/          # TypeScript interfaces
│   ├── app.routes.ts        # Routing config
│   └── app.config.ts        # App configuration
├── environments/
│   ├── environment.ts       # Dev: uses /api/ proxy
│   └── environment.prod.ts  # Prod: direct pokeapi.co
├── styles/
│   └── _theme-colors.scss   # Global theme colors
└── proxy.conf.json          # Dev proxy to pokeapi.co
```

## Key Conventions

### 1. Standalone Components
All components use `standalone: true` with explicit `imports` array.

### 2. SCSS Styling
- Use `.scss` extension (configured in angular.json)
- Component styles use `styleUrls: ['./component.scss']`
- Global theme in `styles/_theme-colors.scss`

### 3. API Calls (HttpService)
```typescript
// All API calls go through HttpService
@Injectable()
export class HttpService {
  private http = inject(HttpClient);
  
  public getPokemon(name: string): Observable<any> {
    return this.http.get(`${environment.url}pokemon/${name}`)
      .pipe(catchError(this.handleError('getPokemon')));
  }
  
  // Error handling throws errors (not silent)
  private handleError(operation: string) {
    return (error: any) => throwError(() => error);
  }
}
```

### 4. Environment Configuration
- **Dev**: `environment.url = '/api/'` (proxied via proxy.conf.json)
- **Prod**: `environment.url = 'https://pokeapi.co/api/v2/'`

### 5. Lazy Loading Routes
```typescript
// app.routes.ts
{
  path: 'pokemons/:pokemon',
  loadComponent: () => import('./pages/pokemon/pokemon.component').then(m => m.PokemonComponent)
}
```

### 6. Component Pattern
```typescript
@Component({
  standalone: true,
  selector: 'app-pokemon-xxx-card',
  templateUrl: './xxx.component.html',
  styleUrls: ['./xxx.component.scss'],
  imports: [CommonModule, MatCardModule, ...]
})
export class XxxComponent implements OnChanges {
  @Input() pokemon: any;
  
  ngOnChanges() { this.loadData(); }
}
```

## Development Workflow

### Start Dev Server
```bash
npm run start
# Runs on http://localhost:4200 with proxy to pokeapi.co
```

### Build for Production
```bash
npm run build
# Output: dist/angular-pokemon-pokedex/
# For GitHub Pages: ng build --output-path docs --base-href /angular-pokemon-pokedex/
```

## Common Tasks

### Adding a New Pokemon Card Component
1. Create component in `src/app/pages/pokemon/pokemon-new-card/`
2. Add `.scss` file (not `.css`)
3. Register in `pokemon.component.ts` imports
4. Add to `pokemon.component.html` and grid layout in `.scss`

### Adding a New API Endpoint
1. Add method to `HttpService`
2. Use `environment.url` for base URL
3. Handle errors with `catchError(this.handleError('methodName'))`

### Modifying Type Chart Colors
Edit `src/styles/_theme-colors.scss` for type-based color mappings.

## Testing API Calls
```bash
# Test proxy (when dev server running)
curl http://localhost:4200/api/pokemon/pikachu

# Test direct API
curl https://pokeapi.co/api/v2/pokemon/pikachu
```

## Known Issues / Gotchas

1. **Proxy requires server restart** after config changes
2. **CORS**: Dev uses proxy, prod uses direct API
3. **Error handling**: HttpService throws errors - components must catch them
4. **Image URLs**: PokeAPI returns various sprite URLs - use `front_default` and `front_shiny`
5. **Evolution chain**: Requires separate API call to `/evolution-chain/{id}`
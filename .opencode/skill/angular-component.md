---
name: "angular-component"
description: "Use when creating or modifying Angular components - follows Angular 22+ best practices with standalone components, signals, resource API, and modern control flow"
---

# Angular Component Skill (Angular 22+)

## Standalone Component Template (Angular 22)

```typescript
import { 
  Component, 
  Input, 
  Output, 
  EventEmitter, 
  signal, 
  computed, 
  effect,
  inject,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

// Import services
import { PokemonService } from '../../services/pokemon.service';

@Component({
  standalone: true,
  selector: 'app-pokemon-card',
  templateUrl: './pokemon-card.component.html',
  styleUrls: ['./pokemon-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ]
})
export class PokemonCardComponent implements OnInit, OnDestroy {
  // ============ INPUTS (Angular 17.1+ signal inputs) ============
  @Input({ required: true }) pokemonId!: string;
  @Input() variant: 'default' | 'compact' = 'default';
  
  // Transform input (booleanAttribute, numberAttribute, etc.)
  @Input({ transform: (v: string) => v === 'true' }) clickable = true;

  // ============ OUTPUTS ============
  @Output() pokemonClick = new EventEmitter<Pokemon>();
  @Output() favoriteToggle = new EventEmitter<{id: string; favorite: boolean}>();

  // ============ INJECTED SERVICES ============
  private readonly pokemonService = inject(PokemonService);

  // ============ LOCAL STATE (Signals) ============
  protected readonly pokemon = signal<Pokemon | null>(null);
  protected readonly isLoading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly isFavorite = signal(false);

  // ============ COMPUTED (Derived State) ============
  protected readonly displayName = computed(() => 
    this.pokemon()?.name.charAt(0).toUpperCase() + this.pokemon()?.name.slice(1)
  );
  
  protected readonly primaryType = computed(() => 
    this.pokemon()?.types[0]?.type.name ?? 'unknown'
  );

  protected readonly typeColor = computed(() => 
    this.getTypeColor(this.primaryType())
  );

  // ============ LIFECYCLE ============
  ngOnInit(): void {
    this.loadPokemon();
  }

  ngOnDestroy(): void {
    // Cleanup if needed (subscriptions, timers, etc.)
  }

  // ============ METHODS ============
  private loadPokemon(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.pokemonService.getPokemon(this.pokemonId).subscribe({
      next: (pokemon) => {
        this.pokemon.set(pokemon);
        this.isFavorite.set(this.checkFavorite(pokemon.id));
      },
      error: (err) => {
        this.error.set(err.message || 'Failed to load Pokémon');
        console.error('Pokemon load error:', err);
      },
      complete: () => this.isLoading.set(false)
    });
  }

  protected onCardClick(): void {
    if (this.clickable && this.pokemon()) {
      this.pokemonClick.emit(this.pokemon()!);
    }
  }

  protected onFavoriteClick(event: Event): void {
    event.stopPropagation();
    const pokemon = this.pokemon();
    if (pokemon) {
      const newFav = !this.isFavorite();
      this.isFavorite.set(newFav);
      this.favoriteToggle.emit({ id: pokemon.id.toString(), favorite: newFav });
    }
  }

  protected retryLoad(): void {
    this.loadPokemon();
  }

  private checkFavorite(id: number): boolean {
    const favs = JSON.parse(localStorage.getItem('favorites') || '[]');
    return favs.includes(id);
  }

  private getTypeColor(type: string): string {
    const colors: Record<string, string> = {
      fire: '#FF6B6B', water: '#4EC9B0', grass: '#98D687',
      electric: '#FFD86B', psychic: '#FF6BCB', /* ... */
    };
    return colors[type] || '#9E9E9E';
  }
}
```

## Modern Control Flow (Angular 17+)

```html
<!-- @if / @else -->
@if (isLoading()) {
  <mat-spinner diameter="32" class="loader"></mat-spinner>
} @else if (error()) {
  <div class="error-state">
    <mat-icon>error_outline</mat-icon>
    <p>{{ error() }}</p>
    <button mat-button (click)="retryLoad()">Retry</button>
  </div>
} @else {
  <mat-card class="pokemon-card" [class.compact]="variant === 'compact'" (click)="onCardClick()">
    
    <!-- @for with track -->
    @for (type of pokemon()?.types; track type.slot) {
      <span class="type-badge" [style.background-color]="getTypeColor(type.type.name)">
        {{ type.type.name | titlecase }}
      </span>
    } @empty {
      <span class="type-badge unknown">Unknown</span>
    }

    <!-- @switch (Angular 19+) -->
    @switch (variant) {
      @case ('compact') {
        <div class="compact-view">
          <img [src]="pokemon()?.sprites.front_default" [alt]="pokemon()?.name" />
          <span>{{ displayName() }}</span>
        </div>
      }
      @default {
        <div class="default-view">
          <app-pokemon-image [pokemon]="pokemon()"></app-pokemon-image>
          <div class="info">
            <h3>{{ displayName() }} <span class="id">#{{ pokemon()?.id }}</span></h3>
            <div class="stats-preview">
              @for (stat of pokemon()?.stats.slice(0, 3); track stat.stat.name) {
                <div class="stat-mini">
                  <span>{{ stat.stat.name | titlecase }}</span>
                  <span>{{ stat.base_stat }}</span>
                </div>
              }
            </div>
          </div>
        </div>
      }
    }
  </mat-card>
}
```

## Signal Inputs & Model Inputs (Angular 17.1+)

```typescript
@Component({...})
export class MyComponent {
  // Required signal input
  @Input({ required: true }) id!: string;
  
  // Signal input with default
  @Input() count = signal(0);
  
  // Transform function
  @Input({ transform: (v: string) => v.split(',') }) tags = signal<string[]>([]);
  
  // Boolean attribute (presence = true)
  @Input({ transform: booleanAttribute }) disabled = false;
  
  // Number attribute
  @Input({ transform: numberAttribute }) pageSize = 20;
  
  // Model input (two-way binding) - Angular 22+
  @Input({ required: true }) @model() value = signal('');
  
  // Or shorthand
  @model() name = signal('');
  
  // Model with transform
  @model({ transform: (v: string) => v.trim() }) search = signal('');
}
```

```html
<!-- Usage with model (two-way) -->
<app-search-input [(search)]="searchTerm"></app-search-input>

<!-- In parent -->
searchTerm = signal('');
```

## Resource API (Angular 22+ Experimental)

```typescript
import { Component, inject, resource, rxResource } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PokemonService } from './pokemon.service';

@Component({...})
export class PokemonListComponent {
  private pokemonService = inject(PokemonService);
  private http = inject(HttpClient);

  // Signal for pagination
  page = signal(0);
  pageSize = signal(20);

  // rxResource for Observable-based data
  pokemonList = rxResource({
    params: () => ({ 
      limit: this.pageSize(), 
      offset: this.page() * this.pageSize() 
    }),
    stream: ({ params }) => this.pokemonService.getPokemonList(params.limit, params.offset)
  });

  // Computed for loading state
  isLoading = computed(() => this.pokemonList.isLoading());
  error = computed(() => this.pokemonList.error());
  pokemon = computed(() => this.pokemonList.value()?.results ?? []);

  // Methods to trigger reload
  nextPage() { this.page.update(p => p + 1); }
  prevPage() { this.page.update(p => Math.max(0, p - 1)); }
  refresh() { this.pokemonList.reload(); }
}
```

```html
@if (pokemonList.isLoading()) {
  <mat-progress-bar mode="indeterminate"></mat-progress-bar>
}

@for (p of pokemon(); track p.name) {
  <app-pokemon-card [pokemonId]="p.name"></app-pokemon-card>
} @empty {
  <p>No Pokémon found</p>
}

<div class="pagination">
  <button mat-button (click)="prevPage()" [disabled]="page() === 0">Previous</button>
  <span>Page {{ page() + 1 }}</span>
  <button mat-button (click)="nextPage()">Next</button>
</div>
```

## Linked Signals (Angular 22+)

```typescript
@Component({...})
export class PokemonFilterComponent {
  // Source signals
  allPokemon = signal<Pokemon[]>([]);
  searchTerm = signal('');
  selectedTypes = signal<string[]>([]);
  sortBy = signal<'name' | 'id' | 'height'>('name');

  // Linked signal - automatically updates when source changes
  filteredPokemon = linkedSignal(() => {
    let result = this.allPokemon();
    
    // Filter by search
    if (this.searchTerm()) {
      const term = this.searchTerm().toLowerCase();
      result = result.filter(p => p.name.includes(term));
    }
    
    // Filter by types
    if (this.selectedTypes().length > 0) {
      result = result.filter(p => 
        p.types.some(t => this.selectedTypes().includes(t.type.name))
      );
    }
    
    // Sort
    result = [...result].sort((a, b) => {
      const field = this.sortBy();
      if (field === 'name') return a.name.localeCompare(b.name);
      if (field === 'id') return a.id - b.id;
      return a.height - b.height;
    });
    
    return result;
  });

  // Reset filters
  clearFilters() {
    this.searchTerm.set('');
    this.selectedTypes.set([]);
    this.sortBy.set('name');
  }
}
```

## Effects for Side Effects

```typescript
@Component({...})
export class PokemonDetailComponent {
  pokemon = signal<Pokemon | null>(null);
  
  // Effect runs when pokemon() changes
  private readonly titleEffect = effect(() => {
    const p = this.pokemon();
    if (p) {
      document.title = `${p.name} | Pokédex`;
    }
  });

  // Effect with cleanup
  private readonly autoSaveEffect = effect((onCleanup) => {
    const p = this.pokemon();
    if (!p) return;
    
    const subscription = this.pokemonService.watchChanges(p.id)
      .subscribe(changes => this.handleChanges(changes));
    
    onCleanup(() => subscription.unsubscribe());
  });

  // Effect for localStorage sync
  private readonly persistEffect = effect(() => {
    const p = this.pokemon();
    if (p) {
      localStorage.setItem('lastViewed', JSON.stringify(p));
    }
  });
}
```

## ViewChild/ContentChild with Signals (Angular 17+)

```typescript
@Component({...})
export class ParentComponent {
  // Signal-based view child
  @ViewChild('scrollContainer') scrollContainer = signal<ElementRef<HTMLDivElement> | undefined>(undefined);
  
  // Or traditional with signal
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  paginatorSignal = toSignal(this.paginator?.page);
  
  scrollToTop() {
    this.scrollContainer()?.nativeElement.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
```

## Host Binding & Attributes

```typescript
@Component({
  selector: 'app-pokemon-card',
  host: {
    '[class.favorite]': 'isFavorite()',
    '[attr.data-pokemon-id]': 'pokemon()?.id',
    '(click)': 'onHostClick($event)',
    '(mouseenter)': 'onHover()',
    '(mouseleave)': 'onLeave()'
  }
})
export class PokemonCardComponent {
  @HostBinding('class.loading') isLoading = signal(false);
  @HostBinding('style.--type-color') typeColor = signal('#9E9E9E');
  
  @HostListener('window:keydown.escape')
  onEscape() { this.close(); }
}
```

## Testing with Signals

```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { PokemonCardComponent } from './pokemon-card.component';
import { PokemonService } from '../../services/pokemon.service';

describe('PokemonCardComponent', () => {
  let component: PokemonCardComponent;
  let fixture: ComponentFixture<PokemonCardComponent>;
  let pokemonService: jasmine.SpyObj<PokemonService>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('PokemonService', ['getPokemon']);
    
    await TestBed.configureTestingModule({
      imports: [PokemonCardComponent],
      providers: [
        { provide: PokemonService, useValue: spy },
        provideHttpClientTesting()
      ]
    }).compileComponents();

    pokemonService = TestBed.inject(PokemonService) as jasmine.SpyObj<PokemonService>;
    fixture = TestBed.createComponent(PokemonCardComponent);
    component = fixture.componentInstance;
    
    // Set required input
    fixture.componentRef.setInput('pokemonId', 'pikachu');
  });

  it('should load pokemon on init', () => {
    const mockPokemon = { id: 25, name: 'pikachu', types: [], stats: [] };
    pokemonService.getPokemon.and.returnValue(of(mockPokemon));
    
    fixture.detectChanges(); // triggers ngOnInit
    
    expect(component.isLoading()).toBeTrue();
    
    // Wait for async
    fixture.whenStable().then(() => {
      expect(component.pokemon()).toEqual(mockPokemon);
      expect(component.isLoading()).toBeFalse();
    });
  });

  it('should emit click event when clicked', () => {
    const mockPokemon = { id: 25, name: 'pikachu', types: [], stats: [] };
    pokemonService.getPokemon.and.returnValue(of(mockPokemon));
    
    fixture.detectChanges();
    fixture.whenStable().then(() => {
      spyOn(component.pokemonClick, 'emit');
      
      const card = fixture.nativeElement.querySelector('mat-card');
      card.click();
      
      expect(component.pokemonClick.emit).toHaveBeenCalledWith(mockPokemon);
    });
  });
});
```

## Migration Checklist (Angular 17 → 22)

- [ ] Convert to standalone components
- [ ] Use `inject()` instead of constructor injection
- [ ] Replace `*ngIf/*ngFor` with `@if/@for`
- [ ] Use `signal()` for local state
- [ ] Use `computed()` for derived state
- [ ] Use `linkedSignal()` for filtered/sorted lists
- [ ] Use `@model()` for two-way binding
- [ ] Use `rxResource()` for async data
- [ ] Use `effect()` for side effects
- [ ] Set `changeDetection: ChangeDetectionStrategy.OnPush`
- [ ] Use functional interceptors
- [ ] Test with `fixture.componentRef.setInput()`
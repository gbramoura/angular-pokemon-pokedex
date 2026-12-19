import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	OnDestroy,
	OnInit,
	ViewChild,
} from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import {
	catchError,
	debounceTime,
	map,
	startWith,
	switchMap,
	takeUntil,
	tap,
} from 'rxjs/operators';
import { HttpService } from '../../../app/services';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { PokemonCardComponent } from './pokemon-card/pokemon-card.component';
import { FormsModule } from '@angular/forms';
import { merge, Observable, of, Subject, Subscription } from 'rxjs';

@Component({
	standalone: true,
	selector: 'app-pokemons',
	templateUrl: './pokemons.component.html',
	styleUrls: ['./pokemons.component.scss'],
	imports: [
		CommonModule,
		MatFormFieldModule,
		MatInputModule,
		MatIconModule,
		MatPaginatorModule,
		FormsModule,
		PokemonCardComponent,
	],
})
export class PokemonsComponent implements OnInit, OnDestroy, AfterViewInit {
	isLoading: boolean = false;
	pokemons: any[] = [];
	allPokemons: any[] = [];

	private destroy$ = new Subject<void>();
	public filterSubject: Subject<void> = new Subject();
	public filterStr = '';

	private subscription = new Subscription();
	private _paginator!: MatPaginator;

	@ViewChild(MatPaginator) set paginator(value: MatPaginator) {
		if (value) {
			this._paginator = value;
			this.setupReactivePipeline();
		}
	}
	get paginator(): MatPaginator {
		return this._paginator;
	}

	public pageSize: number = 20;
	public pageIndex: number = 0;
	public length: number = 0;

	constructor(
		private http: HttpService,
		private cdr: ChangeDetectorRef,
	) {}

	ngAfterViewInit(): void {
		this.isLoading = true;

		this.fetchPokemonDataOnce()
			.pipe(
				catchError((error) => {
					this.allPokemons = [];
					return of([]);
				}),
			)
			.subscribe((fullResults) => {
				console.log(fullResults);
				this.allPokemons = fullResults;
				this.isLoading = false;
				this.cdr.detectChanges();
				// setupReactivePipeline will be called when paginator is available via setter
			});
	}

	private fetchPokemonDataOnce(): Observable<any[]> {
		return this.http
			.getPokemons(10000, 0)
			.pipe(map((data) => (!data || !data.results ? [] : data.results)));
	}

	private setupReactivePipeline(): void {
		if (!this.allPokemons || !this._paginator) return;

		const filterChange$ = this.filterSubject.pipe(debounceTime(500));
		const paginatorReset$ = merge(filterChange$).pipe(
			tap(() => {
				this._paginator.pageIndex = 0;
			}),
		);

		const dataTrigger$ = merge(paginatorReset$, this._paginator.page).pipe(
			startWith({}),
			takeUntil(this.destroy$),
		);

		const mainSubscription$ = dataTrigger$
			.pipe(
				switchMap(() => {
					let results = this.allPokemons;

					if (!results || results.length === 0) {
						this.length = 0;
						return of([]);
					}

					const filterRes = this.filterPokemon(this.filterStr, results);

					this.length = filterRes.length;

					return of(
						filterRes.slice(
							this._paginator.pageIndex * this.pageSize,
							(this._paginator.pageIndex + 1) * this.pageSize,
						),
					);
				}),
			)
			.subscribe({
				next: (results: any[]) => {
					this.pokemons = results;
					this.isLoading = false;
					this.cdr.detectChanges();
				},
				error: (err) => {
					this.isLoading = false;
					this.cdr.detectChanges();
				},
			});

		this.subscription = mainSubscription$;
	}

	ngOnDestroy(): void {
		this.subscription.unsubscribe();
		this.destroy$.next();
		this.destroy$.complete();
	}

	ngOnInit(): void {
		this.isLoading = true;
	}

	filterPokemon(search: string, pokemons: any[]): any[] {
		return pokemons.filter((result: any) =>
			String(result.name).toLowerCase().replace('-', ' ').includes(search.toLowerCase()),
		);
	}

	public clearSearch(): void {
		this.filterStr = '';
		this.filterSubject.next();
	}

	public getPageRange(): string {
		const start = this._paginator?.pageIndex
			? this._paginator.pageIndex * this.pageSize + 1
			: 1;
		const end = Math.min(
			(this._paginator?.pageIndex ? this._paginator.pageIndex + 1 : 1) * this.pageSize,
			this.length,
		);
		return `${start} - ${end}`;
	}
}

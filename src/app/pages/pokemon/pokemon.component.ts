import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
	Observable,
	concat,
	map,
	of,
	switchMap,
	tap,
	toArray,
	zip,
	catchError,
	throwError,
	forkJoin,
	Subscription,
	timeout,
} from 'rxjs';
import { PokemonTypeDamage } from '../../interfaces';
import { HttpService } from '../../services';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { PokemonFormsCardComponent } from './pokemon-forms-card/pokemon-forms-card.component';
import { PokemonDetailsCardComponent } from './pokemon-details-card/pokemon-details-card.component';
import { PokemonEvolutionCardComponent } from './pokemon-evolution-card/pokemon-evolution-card.component';
import { PokemonImageCardComponent } from './pokemon-image-card/pokemon-image-card.component';
import { PokemonStatisticsCardComponent } from './pokemon-statistics-card/pokemon-statistics-card.component';
import { PokemonTypechartCardComponent } from './pokemon-typechart-card/pokemon-typechart-card.component';
import { LoaderComponent } from '../../components/loader/loader.component';
import { MatIcon } from '@angular/material/icon';
import { MatCard } from '@angular/material/card';

@Component({
	standalone: true,
	selector: 'app-pokemon',
	templateUrl: './pokemon.component.html',
	styleUrls: ['./pokemon.component.scss'],
	imports: [
		PokemonFormsCardComponent,
		PokemonDetailsCardComponent,
		PokemonEvolutionCardComponent,
		PokemonImageCardComponent,
		PokemonStatisticsCardComponent,
		PokemonTypechartCardComponent,
		LoaderComponent,
		CommonModule,
		MatButtonModule,
		MatCard,
	],
})
export class PokemonComponent implements OnInit {
	public isLoading: boolean = false;
	public errorMessage: string = '';

	public pokemonMainData: any = null;
	public pokemonSpecieData: any = null;
	public pokemonFormData: any = null;
	public pokemonEvolutionChainData: any = null;
	public pokemonTypeChartData: any = null;

	constructor(
		private route: ActivatedRoute,
		private httpService: HttpService,
		private cdr: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.fetchPokemonData();
	}

	public fetchPokemonData() {
		this.route.paramMap
			.pipe(
				switchMap((paramMap) => {
					const pokemonId = paramMap.get('pokemon');

					if (!pokemonId) {
						this.errorMessage = 'Invalid Pokemon ID';
						this.isLoading = false;
						return of(null);
					}

					return this.loadPokemonData(pokemonId);
				}),
				switchMap((value) => {
					this.pokemonMainData = value?.[0];
					this.pokemonSpecieData = value?.[1];
					this.pokemonFormData = value?.[2];
					this.pokemonTypeChartData = value?.[3];
					this.pokemonEvolutionChainData = value?.[4];

					this.isLoading = false;
					this.cdr.detectChanges();

					return of();
				}),
				catchError((error) => {
					this.errorMessage = 'Failed to load Pokemon data. Please try again.';
					this.isLoading = false;
					this.cdr.detectChanges();
					return throwError(() => error);
				}),
			)
			.subscribe();
	}

	public loadPokemonData(pokemonId: string) {
		this.isLoading = true;
		this.errorMessage = '';

		return this.httpService.getPokemon(pokemonId).pipe(
			timeout(2000),
			switchMap((pokemonMainData) =>
				forkJoin([
					of(pokemonMainData),
					this.httpService.getPokemonSpecies(pokemonId),
					this.httpService.getPokemonForm(pokemonId),
					this.getPokemonTypeChartData(pokemonMainData),
				]),
			),
			switchMap(
				([pokemonMainData, pokemonSpecieData, pokemonFormData, pokemonTypeChartData]) =>
					forkJoin([
						of(pokemonMainData),
						of(pokemonSpecieData),
						of(pokemonFormData),
						of(pokemonTypeChartData),
						this.httpService.getPokemonEvolutionChain(
							this.httpService.getID(pokemonSpecieData.evolution_chain.url),
						),
					]),
			),
		);
	}

	public retryLoadPokemonData() {
		this.fetchPokemonData();
	}

	public getPokemonTypeChartData(pokemonData: any): Observable<any> {
		return this.httpService.getTypes().pipe(
			switchMap((pokemonTypesData) => {
				return concat(
					...pokemonData.types.map((typeData: any) => {
						return this.httpService.getPokemonTypes(typeData.type.name).pipe(
							map((pokemonType) => {
								const damaged: Array<PokemonTypeDamage> = [];

								pokemonType.damage_relations.double_damage_from.map(
									(doubleDamage: any) => {
										damaged.push({ type: doubleDamage.name, damage: 2 });
									},
								);

								pokemonType.damage_relations.half_damage_from.map(
									(halfDamage: any) => {
										damaged.push({ type: halfDamage.name, damage: 0.5 });
									},
								);

								pokemonType.damage_relations.no_damage_from.map((noDamage: any) => {
									damaged.push({ type: noDamage.name, damage: 0 });
								});

								return damaged;
							}),
						);
					}),
				).pipe(
					toArray(),
					map((damagedTypes: any) => {
						return pokemonTypesData.results.map((result: any) => {
							let filterDamaged = damagedTypes[0].filter(
								(e: any) => e.type == result.name,
							);

							if (damagedTypes.length >= 2) {
								filterDamaged = [...filterDamaged, ...damagedTypes[1]].filter(
									(e) => e.type == result.name,
								);
							}

							let finalDamageTakenByType =
								filterDamaged.length <= 0
									? 1
									: filterDamaged.reduce((a: any, b: any) => {
											a.damage *= b.damage;
											return a;
										}).damage;

							return { name: result.name, damage: finalDamageTakenByType };
						});
					}),
					map((finalDamagedTypes) => {
						const finalTypes = pokemonTypesData.results.map((e: any) => {
							return { name: e.name, description: e.name.substr(0, 3) };
						});

						return {
							PokemonTypesData: finalTypes,
							PokemonTypesDamagedData: finalDamagedTypes,
						};
					}),
				);
			}),
		);
	}
}

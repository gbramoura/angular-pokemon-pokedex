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
	],
})
export class PokemonComponent implements OnInit {
	public isLoading: boolean = false;
	public errorMessage: string = '';

	constructor(
		private route: ActivatedRoute,
		private httpService: HttpService,
		private activeRoute: ActivatedRoute,
		private cdr: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.loadPokemonData();
	}

	public pokemonMainData: any = null;
	public pokemonSpecieData: any = null;
	public pokemonFormData: any = null;
	public pokemonEvolutionChainData: any = null;
	public pokemonTypeChartData: any = null;

	public loadPokemonData(): void {
		this.isLoading = true;
		this.errorMessage = '';
		const pokemonId = this.getPokemonId();

		if (!pokemonId) {
			this.errorMessage = 'Invalid Pokemon ID';
			this.isLoading = false;
			return;
		}

		this.httpService
			.getPokemon(pokemonId)
			.pipe(
				switchMap((pokemonMainData) => {
					return zip([
						of(pokemonMainData),
						this.httpService.getPokemonSpecies(pokemonId),
					]);
				}),
				switchMap(([pokemonMainData, pokemonSpecieData]) => {
					return zip([
						of(pokemonMainData),
						of(pokemonSpecieData),
						this.httpService.getPokemonForm(pokemonId),
						this.httpService.getPokemonEvolutionChain(
							this.httpService.getID(pokemonSpecieData.evolution_chain.url),
						),
						this.getPokemonTypeChartData(pokemonMainData),
					]);
				}),
				catchError((error) => {
					console.error('Failed to load Pokemon data:', error);
					this.errorMessage = 'Failed to load Pokemon data. Please try again.';
					this.isLoading = false;

					return throwError(() => error);
				}),
			)
			.subscribe({
				next: ([
					pokemonMainData,
					pokemonSpecieData,
					pokemonFormData,
					pokemonEvolutionChainData,
					pokemonTypeChartData,
				]) => {
					this.pokemonMainData = pokemonMainData;
					this.pokemonSpecieData = pokemonSpecieData;
					this.pokemonFormData = pokemonFormData;
					this.pokemonEvolutionChainData = pokemonEvolutionChainData;
					this.pokemonTypeChartData = pokemonTypeChartData;

					this.isLoading = false;
					this.cdr.detectChanges();
				},
				error: (error) => {
					console.error('Subscription error:', error);
					this.errorMessage = 'Failed to load Pokemon data. Please try again.';
					this.isLoading = false;
					this.cdr.detectChanges();
				},
			});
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

	public getPokemonId(): string {
		return String(this.route.snapshot.paramMap.get('pokemon')) || '';
	}
}

import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { switchMap, tap } from 'rxjs';
import { HttpService } from '../../../../services';
import { CommonModule } from '@angular/common';
import { CapitalizeAlTextPipe } from '../../../../pipes';

@Component({
	standalone: true,
	selector: 'app-pokemon-chain-card',
	templateUrl: './pokemon-chain-card.component.html',
	styleUrls: ['./pokemon-chain-card.component.scss'],
	imports: [CommonModule, CapitalizeAlTextPipe],
})
export class PokemonChainCardComponent implements OnInit {
	@Input() pokemonSpeciesId: any;
	@Input() pokemonEvolveReason: any;

	public pokemons: any;
	public species: any;

	constructor(
		private http: HttpService,
		private router: Router,
		private cdr: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.prepareData();
	}

	public prepareData(): void {
		this.http
			.getPokemon(this.pokemonSpeciesId)
			.pipe(
				tap((pokemon) => (this.pokemons = pokemon)),
				switchMap((_) => this.http.getPokemonSpecies(this.pokemonSpeciesId)),
				tap((specie) => (this.species = specie)),
				tap(() => this.cdr.detectChanges()),
			)
			.subscribe();
	}

	public getImageSourceValue(pokemon: any): string {
		return pokemon.sprites.front_default;
	}

	public goToPokemon(): void {
		this.router.navigate([`/pokemons/${this.pokemons.name}`]);
	}

	public getEvolveDescription(): string {
		return 'not implemented yet';
	}
}

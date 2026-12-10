import { Component, Input, OnInit } from '@angular/core';
import { tap } from 'rxjs';
import { HttpService, PokemonFormattingService } from '../../../services';
import { PokemonService } from '../../../services/pokemon.service';
import { MatCardModule } from '@angular/material/card';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CapitalizeAlTextPipe } from '../../../pipes';

@Component({
	standalone: true,
	selector: 'app-pokemon-card',
	templateUrl: './pokemon-card.component.html',
	styleUrls: [ './pokemon-card.component.css' ],
	imports: [ MatCardModule, CommonModule, RouterModule, CapitalizeAlTextPipe ]
})
export class PokemonCardComponent implements OnInit {
	@Input() id: string | undefined;

	pokemon: any | undefined;
	color: string | undefined;

	constructor(
		private http: HttpService,
		public poke: PokemonService,
		public format: PokemonFormattingService
	) {}

	ngOnInit(): void {
		this.http
			.getPokemon(this.id as string)
			.pipe(tap((pokemon) => (this.pokemon = pokemon)))
			.subscribe();
	}

	public getPokemonImage(pokemon: any, isHome: boolean = false) {
		if (isHome) {
			return pokemon.sprites.other.home.front_default;
		}

		return pokemon.sprites.front_default;
	}
}

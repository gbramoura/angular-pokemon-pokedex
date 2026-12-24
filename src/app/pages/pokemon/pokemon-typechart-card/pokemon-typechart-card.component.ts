import { Component, Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { PokemonService } from '../../../services';
import { CommonModule } from '@angular/common';
import { CapitalizeAlTextPipe } from '../../../pipes';

@Component({
	standalone: true,
	selector: 'app-pokemon-typechart-card',
	templateUrl: './pokemon-typechart-card.component.html',
	styleUrls: ['./pokemon-typechart-card.component.scss'],
	imports: [CommonModule, MatCardModule, CapitalizeAlTextPipe],
})
export class PokemonTypechartCardComponent {
	@Input() pokemonData: any;
	@Input() pokemonTypeData: any;

	public pageSize: number = 10;
	public pageIndex: number = 0;
	public length: number = 0;

	constructor(public pokemonService: PokemonService) {}

	public getClassByDamage(damage: number): string {
		switch (damage) {
			case 0.25:
				return 'not-realy-effective';
			case 0.5:
				return 'not-very-effective';
			case 0:
				return 'no-effect';
			case 2:
				return 'super-effective';
			case 4:
				return 'mega-effective';
			default:
				return '';
		}
	}
}

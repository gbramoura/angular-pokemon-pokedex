import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { HttpService } from '../../../services';
import { CommonModule } from '@angular/common';
import { PokemonImageFormCardComponent } from './pokemon-image-form-card/pokemon-image-form-card.component';

@Component({
	standalone: true,
	selector: 'app-pokemon-forms-card',
	templateUrl: './pokemon-forms-card.component.html',
	styleUrls: [ './pokemon-forms-card.component.scss' ],
	imports: [PokemonImageFormCardComponent, CommonModule, MatCardModule]
})
export class PokemonFormsCardComponent implements OnChanges {
	@Input() pokemon: any;
	@Input() species: any;

	public varieties: any;

	constructor(private http: HttpService) {}

	ngOnChanges(changes: SimpleChanges): void {
		this.varieties = this.getPokemonVarieties(this.species);
	}

	private getPokemonVarieties(species: any): any[] {
		return species.varieties
			.map((varietie: any) => {
				if (varietie.is_default) {
					return null;
				}

				let id = this.http.getID(varietie.pokemon.url);

				return {
					name: varietie.pokemon.name,
					id: id,
				};
			})
			.filter((v: any) => v != null);
	}
}

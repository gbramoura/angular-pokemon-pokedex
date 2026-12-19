import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { PokemonImage } from '../../../interfaces';
import { PokemonService } from '../../../services';
import { CapitalizeAlTextPipe } from '../../../pipes';

@Component({
	standalone: true,
	selector: 'app-pokemon-image-card',
	templateUrl: './pokemon-image-card.component.html',
	styleUrls: [ './pokemon-image-card.component.scss' ],
    imports: [CapitalizeAlTextPipe, CommonModule, MatCardModule, MatIconModule]
})
export class PokemonImageCardComponent implements OnChanges {
	@Input() pokemon: any;

	public images: Array<PokemonImage> = [];
	public selectedIndex: number = 0;

	constructor(public poke: PokemonService) {}

	ngOnChanges(): void {
		this.loadPokemonImageData();
	}

	public loadPokemonImageData(): void {
		this.images = [];

		if (this.pokemon.sprites.front_default) {
			this.images.push({
				source: this.pokemon.sprites.front_default,
				alt: '',
			});
		}

		if (this.pokemon.sprites.front_shiny) {
			this.images.push({
				source: this.pokemon.sprites.front_shiny,
				alt: '',
			});
		}
	}

	public selectImage(index: number): void {
		this.selectedIndex = index;
	}

	public onPreviousClick(): void {
		if (this.selectedIndex === 0) {
			this.selectedIndex = this.images.length - 1;
		} else {
			this.selectedIndex--;
		}
	}

	public onNextClick(): void {
		if (this.selectedIndex === this.images.length - 1) {
			this.selectedIndex = 0;
		} else {
			this.selectedIndex++;
		}
	}
}

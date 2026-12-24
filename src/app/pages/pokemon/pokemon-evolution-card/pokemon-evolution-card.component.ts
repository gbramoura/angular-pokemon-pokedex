import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { HttpService } from '../../../services';
import { PokemonChainCardComponent } from './pokemon-chain-card/pokemon-chain-card.component';
import { CommonModule } from '@angular/common';

@Component({
	standalone: true,
	selector: 'app-pokemon-evolution-card',
	templateUrl: './pokemon-evolution-card.component.html',
	styleUrls: ['./pokemon-evolution-card.component.scss'],
	imports: [PokemonChainCardComponent, CommonModule, MatCardModule],
})
export class PokemonEvolutionCardComponent implements OnInit {
	@Input() pokemon: any;
	@Input() species: any;

	public evolutionChain: any;

	constructor(
		private http: HttpService,
		private cdr: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		const evolutionChainId = this.getID(this.species.evolution_chain.url);
		this.http.getPokemonEvolutionChain(evolutionChainId).subscribe({
			next: (pokemons) => {
				this.evolutionChain = pokemons;
				this.cdr.detectChanges();
			},
		});
	}

	public isEvolutionAvailable(): boolean {
		return this.evolutionChain.chain.evolves_to.length !== 0;
	}

	public getID(url: string): string | number {
		const splitedUrl = url
			.split('pokeapi.co')[1]
			.split('/')
			.filter((r) => r !== '');
		return splitedUrl[splitedUrl.length - 1];
	}
}

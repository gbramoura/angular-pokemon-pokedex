import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PokemonsComponent } from './pokemons.component';
import { PokemonsRoutingModule } from './pokemons-routing.module';
import { PokemonCardComponent } from './pokemon-card/pokemon-card.component';

@NgModule({
	declarations: [PokemonsComponent, PokemonCardComponent],
	imports: [CommonModule, PokemonsRoutingModule],
})
export class PokemonsModule {}

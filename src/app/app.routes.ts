import { Routes } from '@angular/router';

const routes: Routes = [
	{
		path: 'pokemons',
		data: { breadcrumb: 'Pokemons' },
		loadComponent: () =>
			import('../app/pages/pokemons/pokemons.component').then((m) => m.PokemonsComponent),
	},
	{
		path: 'pokemons/:pokemon',
		data: { breadcrumb: '' },
		loadComponent: () =>
			import('../app/pages/pokemon/pokemon.component').then((m) => m.PokemonComponent),
	},
	{
		path: '',
		redirectTo: '/pokemons',
		pathMatch: 'full',
	},
];

export { routes };

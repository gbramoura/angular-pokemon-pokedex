# AngularPokemonPokedex

This Pokédex project built with Angular was created to update my Angular knowledge and to build a helper page for when I play Pokémon-related games.

## Features

### Dashboard Page

The home page (Dashboard) displays a list of Pokémon along with a search bar. The search bar allows finding Pokémon by name only.

Dashboard preview:

<p align="center"> <img src="assets/angular-dashboard.png" style="border-radius: 5px; width: 80%;"> </p>

### Pokémon Details Page

The Pokémon details page contains various properties selected based on what was needed during game nights with friends. The following features are available:

- Card with Pokémon images (Normal and Shiny)
- Card with key Pokémon descriptions
- Card with base and maximum stats
- Card with type effectiveness table
- Card with Pokémon evolution line

> **Note:** Some features in the evolution line were not implemented as expected.

Pokémon Details preview:

<p align="center"> <img src="assets/angular-details.png" style="border-radius: 5px; width: 80%;"> </p>

## About the Project

The following technologies and versions are used:

- [TypeScript](https://www.typescriptlang.org/) - Version ~6.0.0
- [Angular](https://angular.io/) - Version ^22.3.2
- [Angular Material](https://material.angular.io/) - Version ^22.3.2
- [RxJS](https://rxjs.dev/) - Version ~7.5.0
- [Zone.js](https://github.com/angular/zone.js) - Version ~0.16.3

## Project Setup

### Generating files for GitHub Pages deployment

Run the following command to generate the necessary files for project deployment:

```shell
ng build --output-path docs --base-href /angular-pokemon-pokedex/
```

> **Note:** You must make a copy of the `index.html` file and rename it to `404.html`.

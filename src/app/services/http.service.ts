import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { catchError, Observable, of, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

@Service()
export class HttpService {
	private http = inject(HttpClient);

	private handleError<T>(operation = 'operation'): any {
		return (error: any): Observable<T> => {
			console.error(`${operation} failed:`, error);
			// Re-throw the error so components can handle it properly
			return throwError(() => error);
		};
	}

	public getID(url: string): string | number {
		const splitedUrl = url
			.split('pokeapi.co')[1]
			.split('/')
			.filter((r) => r !== '');
		return splitedUrl[splitedUrl.length - 1];
	}

	public getPokemon(pokemon: string): Observable<any> {
		return this.http
			.get<any>(`${environment.url}pokemon/${pokemon}`)
			.pipe(catchError(this.handleError('getPokemon')));
	}

	public getPokemonForm(pokemon: string): Observable<any> {
		return this.http
			.get<any>(`${environment.url}pokemon-form/${pokemon}`)
			.pipe(catchError(this.handleError('getPokemonForm')));
	}

	public getPokemonSpecies(pokemon: string): Observable<any> {
		return this.http
			.get<any>(`${environment.url}pokemon-species/${pokemon}`)
			.pipe(catchError(this.handleError('getPokemonSpecies')));
	}

	public getTypes(): Observable<any> {
		return this.http
			.get<any>(`${environment.url}type`)
			.pipe(catchError(this.handleError('getTypes')));
	}

	public getPokemonTypes(type: string): Observable<any> {
		return this.http
			.get<any>(`${environment.url}type/${type}`)
			.pipe(catchError(this.handleError('getPokemonTypes')));
	}

	public getPokemonEvolutionChain(pokemon: string | number): Observable<any> {
		return this.http
			.get<any>(`${environment.url}evolution-chain/${pokemon}`)
			.pipe(catchError(this.handleError('getPokemonEvolutionChain')));
	}

	public getPokemons(limit: number, offset: number): Observable<any> {
		return this.http
			.get<any>(`${environment.url}pokemon`, {
				params: new HttpParams().set('limit', limit).set('offset', offset),
			})
			.pipe(catchError(this.handleError('getPokemons')));
	}
}

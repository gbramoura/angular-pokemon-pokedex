import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterModule } from '@angular/router';
import { distinctUntilChanged } from 'rxjs';
import { filter } from 'rxjs/operators';
import { PokemonFormattingService } from '../../services/pokemon-formatting.service';
import { BreadCrumb } from '../../interfaces';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-bread-crumbs',
  imports: [MatIconModule, RouterModule, CommonModule],
  templateUrl: './bread-crumbs.component.html',
})
export class BreadCrumbsComponent implements OnInit {
  public breadcrumbs: BreadCrumb[] = [];

  constructor(
    private route: Router,
    private format: PokemonFormattingService,
    private activatedRoute: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        distinctUntilChanged()
      )
      .subscribe((event) => {
        this.breadcrumbs = this.buildBreadCrumb(this.activatedRoute);
      });
  }

  buildBreadCrumb(router: ActivatedRoute): BreadCrumb[] {
    const route = router.firstChild;
    const path = route?.routeConfig && route.routeConfig.data ? route.routeConfig.path : '';
    const urls = path?.split('/').filter((rec) => rec);

    return (
      urls?.map<BreadCrumb>((rec, index) => {
        let label: string = this.format.getFormattedPokemonName(rec);
        let url: string = urls.filter((u, i) => i <= index).join('/');

        if (rec.startsWith(':') && !!router.snapshot) {
          const paramName = rec.split(':')[1];
          url = url?.replace(
            rec as string,
            route?.snapshot.params[paramName as string]
          ) as string;
          label = route?.snapshot.params[paramName as string];
          label = this.format.getFormattedPokemonName(label);
        }

        return { label: label, url: url };
      }) ?? []
    );
  }
}

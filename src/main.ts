import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

// AG-Grid Community modules registration
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';

// Registrujte všechny Community moduly
ModuleRegistry.registerModules([AllCommunityModule]);

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));

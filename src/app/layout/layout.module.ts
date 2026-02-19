import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { BadgeModule } from 'primeng/badge';

import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { MainLayoutComponent } from './components/main-layout/main-layout.component';
import { NotificationCenterComponent } from './components/notification-center/notification-center.component';
import { MessageService } from 'primeng/api';

@NgModule({
  declarations: [
    HeaderComponent,
    FooterComponent,
    MainLayoutComponent,
    NotificationCenterComponent
  ],
  imports: [
    SharedModule,
    RouterModule,
    OverlayPanelModule,
    BadgeModule
  ],
  exports: [
    MainLayoutComponent
  ],
  providers: [
    MessageService
  ]
})
export class LayoutModule { }


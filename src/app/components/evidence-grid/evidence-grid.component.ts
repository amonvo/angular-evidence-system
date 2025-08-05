import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgGridAngular, AgGridModule } from 'ag-grid-angular';
import { ColDef, GridOptions } from 'ag-grid-community';

// Angular Material imports
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';

import { EvidenceService } from '../../services/evidence.service';
import { EvidenceRecord } from '../../models/evidence';
import { EvidenceFormDialogComponent } from '../evidence-form-dialog/evidence-form-dialog.component';

@Component({
  selector: 'app-evidence-grid',
  standalone: true,
  imports: [
    CommonModule,
    AgGridModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './evidence-grid.component.html',
  styleUrls: ['./evidence-grid.component.scss']
})
export class EvidenceGridComponent implements OnInit {
  @ViewChild('agGrid') agGrid!: AgGridAngular;

  public gridOptions: GridOptions = {
    defaultColDef: {
      sortable: true,
      filter: true,
      resizable: true,
      flex: 1
    },
    pagination: true,
    paginationPageSize: 20,
    rowSelection: 'multiple',
    animateRows: true,
    onRowDoubleClicked: this.onRowDoubleClick.bind(this)
  };

  public columnDefs: ColDef[] = [
    {
      headerName: 'ID',
      field: 'id',
      width: 100,
      pinned: 'left'
    },
    {
      headerName: 'Název',
      field: 'title',
      minWidth: 200
    },
    {
      headerName: 'Kategorie',
      field: 'category',
      width: 150
    },
    {
      headerName: 'Status',
      field: 'status',
      width: 120,
      cellRenderer: (params: any) => {
        const status = params.value;
        const statusClass = `status-${status}`;
        return `<span class="status-badge ${statusClass}">${this.getStatusDisplayName(status)}</span>`;
      }
    },
    {
      headerName: 'Priorita',
      field: 'priority',
      width: 100,
      cellRenderer: (params: any) => {
        return this.getPriorityDisplayName(params.value);
      }
    },
    {
      headerName: 'Přiřazeno',
      field: 'assignedTo',
      width: 150
    },
    {
      headerName: 'Vytvořeno',
      field: 'createdDate',
      width: 120,
      cellRenderer: (params: any) => {
        return new Date(params.value).toLocaleDateString('cs-CZ');
      }
    },
    {
      headerName: 'Vytvořil',
      field: 'createdBy',
      width: 150
    },
    {
      headerName: 'Akce',
      field: 'actions',
      width: 100,
      pinned: 'right',
      cellRenderer: () => {
        return `
          <button class="edit-btn" title="Editovat">
            <mat-icon>edit</mat-icon>
          </button>
          <button class="delete-btn" title="Smazat">
            <mat-icon>delete</mat-icon>
          </button>
        `;
      },
      onCellClicked: this.onActionClick.bind(this)
    }
  ];

  public rowData: EvidenceRecord[] = [];
  public loading = true;

  constructor(
    private evidenceService: EvidenceService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadData();
    this.subscribeToDataChanges();
  }

  subscribeToDataChanges() {
    this.evidenceService.evidence$.subscribe(records => {
      this.rowData = records;
      this.loading = false;
    });
  }

  onGridReady(params: any) {
    params.api.sizeColumnsToFit();
  }

  loadData() {
    // Data se načítají automaticky přes subscription
    this.loading = false;
  }

  onRowDoubleClick(event: any) {
    this.openEditDialog(event.data);
  }

  onActionClick(event: any) {
    const target = event.event.target as HTMLElement;
    const record = event.data as EvidenceRecord;

    if (target.closest('.edit-btn')) {
      this.openEditDialog(record);
    } else if (target.closest('.delete-btn')) {
      this.deleteRecord(record);
    }
  }

  exportToExcel() {
    console.log('Export to Excel clicked');
    this.agGrid.api.exportDataAsExcel({
      fileName: `evidence_export_${new Date().toISOString().split('T')[0]}.xlsx`
    });
  }

  exportToCsv() {
    console.log('Export to CSV clicked');
    this.agGrid.api.exportDataAsCsv({
      fileName: `evidence_export_${new Date().toISOString().split('T')[0]}.csv`
    });
  }

  onNewRecord() {
    this.openCreateDialog();
  }

  private openCreateDialog() {
    const dialogRef = this.dialog.open(EvidenceFormDialogComponent, {
      width: '800px',
      data: { mode: 'create' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.evidenceService.createRecordMock(result).subscribe(() => {
          console.log('Nový záznam byl vytvořen');
        });
      }
    });
  }

  private openEditDialog(record: EvidenceRecord) {
    const dialogRef = this.dialog.open(EvidenceFormDialogComponent, {
      width: '800px',
      data: { mode: 'edit', record }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.evidenceService.updateRecordMock(record.id, result).subscribe(() => {
          console.log('Záznam byl aktualizován');
        });
      }
    });
  }

  private deleteRecord(record: EvidenceRecord) {
    if (confirm(`Opravdu chcete smazat záznam "${record.title}"?`)) {
      this.evidenceService.deleteRecordMock(record.id).subscribe(success => {
        if (success) {
          console.log('Záznam byl smazán');
        }
      });
    }
  }

  private getStatusDisplayName(status: string): string {
    const statusMap: { [key: string]: string } = {
      'draft': 'Rozpracováno',
      'active': 'Aktivní',
      'archived': 'Archivováno',
      'deleted': 'Smazáno'
    };
    return statusMap[status] || status;
  }

  private getPriorityDisplayName(priority: string): string {
    const priorityMap: { [key: string]: string } = {
      'low': 'Nízká',
      'medium': 'Střední',
      'high': 'Vysoká',
      'critical': 'Kritická'
    };
    return priorityMap[priority] || priority;
  }
}

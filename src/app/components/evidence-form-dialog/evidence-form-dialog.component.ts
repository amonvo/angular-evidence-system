import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

// Angular Material imports
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatTreeModule } from '@angular/material/tree';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { EvidenceRecord, EvidenceStatus, Priority } from '../../models/evidence';
import { CategoryService } from '../../services/category.service';
import { Category } from '../../models/evidence';

export interface DialogData {
  record?: EvidenceRecord;
  mode: 'create' | 'edit';
}

@Component({
  selector: 'app-evidence-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatChipsModule,
    MatAutocompleteModule,
    MatTreeModule,
    MatCheckboxModule
  ],
  templateUrl: './evidence-form-dialog.component.html',
  styleUrls: ['./evidence-form-dialog.component.scss']
})
export class EvidenceFormDialogComponent implements OnInit {
  evidenceForm: FormGroup;
  categories: Category[] = [];
  statusOptions = Object.values(EvidenceStatus);
  priorityOptions = Object.values(Priority);

  constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService,
    public dialogRef: MatDialogRef<EvidenceFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    this.evidenceForm = this.createForm();
  }

  ngOnInit() {
    this.loadCategories();
    if (this.data.mode === 'edit' && this.data.record) {
      this.populateForm(this.data.record);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
      description: ['', [Validators.maxLength(1000)]],
      category: ['', [Validators.required]],
      status: [EvidenceStatus.DRAFT, [Validators.required]],
      priority: [Priority.MEDIUM, [Validators.required]],
      assignedTo: [''],
      tags: [[]],
      metadata: this.fb.group({
        department: [''],
        project: [''],
        budget: [''],
        deadline: ['']
      })
    });
  }

  private loadCategories() {
    this.categoryService.getCategories().subscribe(categories => {
      this.categories = this.flattenCategories(categories);
    });
  }

  private flattenCategories(categories: Category[], level: number = 0): Category[] {
    let result: Category[] = [];
    for (const category of categories) {
      const flatCategory = { ...category, level };
      result.push(flatCategory);
      if (category.children) {
        result = result.concat(this.flattenCategories(category.children, level + 1));
      }
    }
    return result;
  }

  private populateForm(record: EvidenceRecord) {
    this.evidenceForm.patchValue({
      title: record.title,
      description: record.description,
      category: record.category,
      status: record.status,
      priority: record.priority,
      assignedTo: record.assignedTo || '',
      tags: [],
      metadata: {
        department: record.metadata?.['department'] || '',
        project: record.metadata?.['project'] || '',
        budget: record.metadata?.['budget'] || '',
        deadline: record.metadata?.['deadline'] || ''
      }
    });
  }

  onSubmit() {
    if (this.evidenceForm.valid) {
      const formValue = this.evidenceForm.value;

      const result: Partial<EvidenceRecord> = {
        title: formValue.title,
        description: formValue.description,
        category: formValue.category,
        status: formValue.status,
        priority: formValue.priority,
        assignedTo: formValue.assignedTo,
        metadata: formValue.metadata,
        modifiedDate: new Date()
      };

      if (this.data.mode === 'create') {
        result.id = this.generateId();
        result.createdDate = new Date();
        result.createdBy = 'current-user'; // TODO: získat z AuthService
      }

      this.dialogRef.close(result);
    } else {
      this.markFormGroupTouched(this.evidenceForm);
    }
  }

  onCancel() {
    this.dialogRef.close();
  }

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  // Getter metody pro template
  get title() { return this.evidenceForm.get('title'); }
  get description() { return this.evidenceForm.get('description'); }
  get category() { return this.evidenceForm.get('category'); }
  get status() { return this.evidenceForm.get('status'); }
  get priority() { return this.evidenceForm.get('priority'); }

  getDialogTitle(): string {
    return this.data.mode === 'create' ? 'Nový evidenční záznam' : 'Editace záznamu';
  }

  getCategoryDisplayName(category: Category): string {
    return '—'.repeat(category.level) + ' ' + category.name;
  }

  getStatusDisplayName(status: string): string {
    const statusMap: { [key: string]: string } = {
      'draft': 'Rozpracováno',
      'active': 'Aktivní',
      'archived': 'Archivováno',
      'deleted': 'Smazáno'
    };
    return statusMap[status] || status;
  }

  getPriorityDisplayName(priority: string): string {
    const priorityMap: { [key: string]: string } = {
      'low': 'Nízká',
      'medium': 'Střední',
      'high': 'Vysoká',
      'critical': 'Kritická'
    };
    return priorityMap[priority] || priority;
  }
}

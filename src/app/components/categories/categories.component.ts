import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

// Angular Material imports
import { MatCardModule } from '@angular/material/card';
import { MatTreeModule } from '@angular/material/tree';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';

// CDK imports
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';

import { CategoryService } from '../../services/category.service';
import { TreeDataSource } from '../../services/tree-data-source';
import { Category, FlatCategory } from '../../models/evidence';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTreeModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatTooltipModule,
    DragDropModule
  ],
  providers: [TreeDataSource],
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.scss']
})
export class CategoriesComponent implements OnInit {
  selectedCategory: FlatCategory | null = null;

  constructor(
    private categoryService: CategoryService,
    public treeDataSource: TreeDataSource
  ) {}

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe(categories => {
      this.treeDataSource.data = categories;
    });
  }

  hasChild = (_: number, node: FlatCategory) => node.expandable;

  onNodeClick(node: FlatCategory) {
    this.selectedCategory = node;
    console.log('Vybraná kategorie:', node.name);
  }

  onToggleNode(node: FlatCategory) {
    this.treeDataSource.treeControl.toggle(node);
  }

  onAddRootCategory() {
    this.openCategoryDialog();
  }

  onAddChildCategory(parentNode: FlatCategory) {
    this.openCategoryDialog(parentNode.id);
  }

  onEditCategory(node: FlatCategory) {
    const category = this.categoryService.getCategoryById(node.id);
    if (category) {
      this.openCategoryDialog(undefined, category);
    }
  }

  onDeleteCategory(node: FlatCategory) {
    if (confirm(`Opravdu chcete smazat kategorii "${node.name}"?`)) {
      this.categoryService.deleteCategory(node.id).subscribe(success => {
        if (success) {
          console.log('Kategorie byla smazána:', node.name);
          this.loadCategories();
          if (this.selectedCategory?.id === node.id) {
            this.selectedCategory = null;
          }
        } else {
          console.log('Chyba při mazání kategorie');
        }
      });
    }
  }

  onDrop(event: CdkDragDrop<FlatCategory[]>) {
    console.log('Drag & drop akce byla provedena');
    console.log('Přesouvaná kategorie:', event.item.data);

    // Opravená implementace bez chyby
    const draggedNode = event.item.data as FlatCategory;

    if (event.previousIndex === event.currentIndex) {
      return; // Žádná změna pozice
    }

    // Pro demonstraci zobrazíme zprávu a přesuneme na root level
    console.log(`Přesouvání kategorie "${draggedNode.name}" na novou pozici`);

    // Přesun kategorie na root level (zjednodušená verze)
    this.categoryService.moveCategory(draggedNode.id, undefined).subscribe(success => {
      if (success) {
        console.log('Kategorie byla úspěšně přesunuta na root level');
        this.loadCategories();
      } else {
        console.log('Chyba při přesouvání kategorie');
      }
    });
  }

  private openCategoryDialog(parentId?: string, editCategory?: Category) {
    // Použití prompt pro jednoduchost - později může být nahrazeno Material Dialog
    const name = prompt(
      editCategory ? 'Editovat název kategorie:' : 'Název nové kategorie:',
      editCategory?.name || ''
    );

    if (name && name.trim()) {
      const description = prompt('Popis kategorie (volitelný):', editCategory?.description || '');

      if (editCategory) {
        // Editace existující kategorie
        this.categoryService.updateCategory(editCategory.id, {
          name: name.trim(),
          description: description?.trim()
        }).subscribe(() => {
          console.log('Kategorie byla aktualizována:', name);
          this.loadCategories();
        });
      } else {
        // Vytvoření nové kategorie
        this.categoryService.createCategory({
          name: name.trim(),
          description: description?.trim()
        }, parentId).subscribe(() => {
          console.log('Kategorie byla vytvořena:', name);
          this.loadCategories();
        });
      }
    }
  }

  getCategoryIcon(node: FlatCategory): string {
    return node.icon || 'folder';
  }

  getCategoryColor(node: FlatCategory): string {
    return node.color || '#607D8B';
  }

  // Helper metody pro template
  getSelectedCategoryInfo(): string {
    if (!this.selectedCategory) return '';
    return `Level ${this.selectedCategory.level} | ${this.selectedCategory.expandable ? 'Expandable' : 'Leaf'}`;
  }

  isRootCategory(node: FlatCategory): boolean {
    return node.level === 0;
  }

  hasDescription(node: FlatCategory): boolean {
    return !!(node.description && node.description.trim());
  }
}

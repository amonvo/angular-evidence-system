import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Category } from '../models/evidence';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private categoriesSubject = new BehaviorSubject<Category[]>([]);
  public categories$ = this.categoriesSubject.asObservable();

  constructor() {
    // Načtení mock dat při inicializaci
    this.loadMockData();
  }

  private loadMockData() {
    const mockCategories: Category[] = [
      {
        id: '1',
        name: 'Smlouvy',
        description: 'Všechny typy smluv',
        level: 0,
        expandable: true,
        isExpanded: true,
        createdDate: new Date('2024-01-01'),
        modifiedDate: new Date('2024-01-01'),
        createdBy: 'admin',
        color: '#2196F3',
        icon: 'description',
        children: [
          {
            id: '1-1',
            name: 'Smlouvy o dílo',
            description: 'Smlouvy o dílo a dodávky',
            parentId: '1',
            level: 1,
            expandable: true,
            isExpanded: false,
            createdDate: new Date('2024-01-02'),
            modifiedDate: new Date('2024-01-02'),
            createdBy: 'admin',
            color: '#1976D2',
            icon: 'build',
            children: [
              {
                id: '1-1-1',
                name: 'IT služby',
                description: 'Smlouvy na IT služby',
                parentId: '1-1',
                level: 2,
                expandable: false,
                createdDate: new Date('2024-01-03'),
                modifiedDate: new Date('2024-01-03'),
                createdBy: 'admin',
                color: '#1565C0',
                icon: 'computer'
              }
            ]
          },
          {
            id: '1-2',
            name: 'Nájemní smlouvy',
            description: 'Smlouvy o nájmu nemovitostí',
            parentId: '1',
            level: 1,
            expandable: false,
            createdDate: new Date('2024-01-04'),
            modifiedDate: new Date('2024-01-04'),
            createdBy: 'admin',
            color: '#1976D2',
            icon: 'home'
          }
        ]
      },
      {
        id: '2',
        name: 'Faktury',
        description: 'Přijaté a vydané faktury',
        level: 0,
        expandable: true,
        isExpanded: false,
        createdDate: new Date('2024-01-05'),
        modifiedDate: new Date('2024-01-05'),
        createdBy: 'admin',
        color: '#4CAF50',
        icon: 'receipt',
        children: [
          {
            id: '2-1',
            name: 'Přijaté faktury',
            description: 'Faktury od dodavatelů',
            parentId: '2',
            level: 1,
            expandable: false,
            createdDate: new Date('2024-01-06'),
            modifiedDate: new Date('2024-01-06'),
            createdBy: 'admin',
            color: '#388E3C',
            icon: 'call_received'
          },
          {
            id: '2-2',
            name: 'Vydané faktury',
            description: 'Faktury pro klienty',
            parentId: '2',
            level: 1,
            expandable: false,
            createdDate: new Date('2024-01-07'),
            modifiedDate: new Date('2024-01-07'),
            createdBy: 'admin',
            color: '#388E3C',
            icon: 'call_made'
          }
        ]
      },
      {
        id: '3',
        name: 'Korespondence',
        description: 'Oficiální korespondence',
        level: 0,
        expandable: false,
        createdDate: new Date('2024-01-08'),
        modifiedDate: new Date('2024-01-08'),
        createdBy: 'admin',
        color: '#FF9800',
        icon: 'mail'
      }
    ];

    this.categoriesSubject.next(mockCategories);
  }

  getCategories(): Observable<Category[]> {
    return this.categories$;
  }

  getCategoryById(id: string): Category | null {
    const categories = this.categoriesSubject.value;
    return this.findCategoryRecursive(categories, id);
  }

  private findCategoryRecursive(categories: Category[], id: string): Category | null {
    for (const category of categories) {
      if (category.id === id) {
        return category;
      }
      if (category.children) {
        const found = this.findCategoryRecursive(category.children, id);
        if (found) return found;
      }
    }
    return null;
  }

  createCategory(category: Partial<Category>, parentId?: string): Observable<Category> {
    const newCategory: Category = {
      id: this.generateId(),
      name: category.name || 'Nová kategorie',
      description: category.description,
      level: parentId ? this.getCategoryLevel(parentId) + 1 : 0,
      expandable: false,
      createdDate: new Date(),
      modifiedDate: new Date(),
      createdBy: 'current-user', // TODO: získat z AuthService
      color: category.color || '#607D8B',
      icon: category.icon || 'folder',
      parentId
    };

    const categories = [...this.categoriesSubject.value];

    if (parentId) {
      this.addCategoryToParent(categories, parentId, newCategory);
    } else {
      categories.push(newCategory);
    }

    this.categoriesSubject.next(categories);
    return new BehaviorSubject(newCategory).asObservable();
  }

  updateCategory(id: string, updates: Partial<Category>): Observable<Category> {
    const categories = [...this.categoriesSubject.value];
    const category = this.findCategoryRecursive(categories, id);

    if (category) {
      Object.assign(category, updates, { modifiedDate: new Date() });
      this.categoriesSubject.next(categories);
      return new BehaviorSubject(category).asObservable();
    }

    throw new Error('Category not found');
  }

  deleteCategory(id: string): Observable<boolean> {
    const categories = [...this.categoriesSubject.value];
    const removed = this.removeCategoryRecursive(categories, id);

    if (removed) {
      this.categoriesSubject.next(categories);
      return new BehaviorSubject(true).asObservable();
    }

    return new BehaviorSubject(false).asObservable();
  }

  moveCategory(categoryId: string, newParentId?: string): Observable<boolean> {
    const categories = [...this.categoriesSubject.value];
    const category = this.findCategoryRecursive(categories, categoryId);

    if (!category) return new BehaviorSubject(false).asObservable();

    // Odstranit z původní pozice
    this.removeCategoryRecursive(categories, categoryId);

    // Aktualizovat level a parentId
    category.parentId = newParentId;
    category.level = newParentId ? this.getCategoryLevel(newParentId) + 1 : 0;
    this.updateCategoryLevelsRecursive(category);

    // Přidat na novou pozici
    if (newParentId) {
      this.addCategoryToParent(categories, newParentId, category);
    } else {
      categories.push(category);
    }

    this.categoriesSubject.next(categories);
    return new BehaviorSubject(true).asObservable();
  }

  private addCategoryToParent(categories: Category[], parentId: string, newCategory: Category) {
    for (const category of categories) {
      if (category.id === parentId) {
        if (!category.children) category.children = [];
        category.children.push(newCategory);
        category.expandable = true;
        return;
      }
      if (category.children) {
        this.addCategoryToParent(category.children, parentId, newCategory);
      }
    }
  }

  private removeCategoryRecursive(categories: Category[], id: string): boolean {
    for (let i = 0; i < categories.length; i++) {
      if (categories[i].id === id) {
        categories.splice(i, 1);
        return true;
      }
      if (categories[i].children) {
        if (this.removeCategoryRecursive(categories[i].children!, id)) {
          // Zkontrolovat, jestli parent má ještě děti
          if (categories[i].children!.length === 0) {
            categories[i].expandable = false;
            delete categories[i].children;
          }
          return true;
        }
      }
    }
    return false;
  }

  private getCategoryLevel(id: string): number {
    const category = this.getCategoryById(id);
    return category ? category.level : 0;
  }

  private updateCategoryLevelsRecursive(category: Category) {
    if (category.children) {
      category.children.forEach(child => {
        child.level = category.level + 1;
        this.updateCategoryLevelsRecursive(child);
      });
    }
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }
}

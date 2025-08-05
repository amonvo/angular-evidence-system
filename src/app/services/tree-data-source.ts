import { Injectable } from '@angular/core';
import { FlatTreeControl } from '@angular/cdk/tree';
import { MatTreeFlatDataSource, MatTreeFlattener } from '@angular/material/tree';
import { BehaviorSubject } from 'rxjs';
import { Category, FlatCategory } from '../models/evidence';

@Injectable()
export class TreeDataSource {
  treeControl = new FlatTreeControl<FlatCategory>(
    node => node.level,
    node => node.expandable
  );

  // Přesunutí transformer definice před MatTreeFlattener
  private transformer = (node: Category, level: number): FlatCategory => {
    return {
      id: node.id,
      name: node.name,
      description: node.description,
      level: level,
      expandable: !!node.children && node.children.length > 0,
      isExpanded: node.isExpanded || false,
      parentId: node.parentId,
      color: node.color,
      icon: node.icon
    };
  };

  treeFlattener = new MatTreeFlattener(
    this.transformer,
    node => node.level,
    node => node.expandable,
    node => node.children || []
  );

  dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);

  private dataChange = new BehaviorSubject<Category[]>([]);

  get data(): Category[] {
    return this.dataChange.value;
  }

  set data(value: Category[]) {
    this.dataChange.next(value);
    this.dataSource.data = value;
  }

  constructor() {
    this.dataChange.subscribe(data => {
      this.dataSource.data = data;
    });
  }

  hasChild = (_: number, node: FlatCategory) => node.expandable;

  isExpandable = (node: FlatCategory) => node.expandable;

  getLevel = (node: FlatCategory) => node.level;
}

export interface EvidenceRecord {
  id: string;
  title: string;
  description: string;
  category: string;
  status: EvidenceStatus;
  createdDate: Date;
  modifiedDate: Date;
  createdBy: string;
  assignedTo?: string;
  priority: Priority;
  attachments?: Attachment[];
  metadata?: { [key: string]: any };
}

export enum EvidenceStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  ARCHIVED = 'archived',
  DELETED = 'deleted'
}

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface Attachment {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadDate: Date;
}

export interface TreeNode {
  id: string;
  name: string;
  type: 'category' | 'item';
  children?: TreeNode[];
  expanded?: boolean;
  parentId?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  parentId?: string;
  level: number;
  expandable: boolean;
  isExpanded?: boolean;
  children?: Category[];
  createdDate: Date;
  modifiedDate: Date;
  createdBy: string;
  color?: string;
  icon?: string;
}

export interface FlatCategory {
  id: string;
  name: string;
  description?: string;
  level: number;
  expandable: boolean;
  isExpanded: boolean;
  parentId?: string;
  color?: string;
  icon?: string;
}

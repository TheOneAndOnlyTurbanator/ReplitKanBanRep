export interface Board {
  id: string;
  parentBoardId: string | null;
  name: string;
  description: string;
  properties: Record<string, any>;
  isArchived: boolean;
  boardIds: string[];

  // ownerId: string;
  // teamId: string | null;
  // createdAt: string;
  // updatedAt: string;
}

export interface BoardCreate {
  name: string;
}

export interface BoardUpdate {
  name?: string;
  description?: string;
  properties?: Record<string, any>;
  isArchived?: boolean;
}

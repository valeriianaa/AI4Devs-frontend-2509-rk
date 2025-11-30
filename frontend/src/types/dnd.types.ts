import { CandidateWithScore } from './candidate.types';

export const ItemTypes = {
  CANDIDATE_CARD: 'candidate_card'
} as const;

export interface DragItem {
  type: string;
  candidate: CandidateWithScore;
  sourceColumnId: string;
}

export interface DragCollectedProps {
  isDragging: boolean;
}

export interface DropCollectedProps {
  isOver: boolean;
  canDrop: boolean;
}

export interface DropResult {
  columnId: string;
}

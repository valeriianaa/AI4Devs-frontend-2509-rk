/**
 * KanbanColumn Component
 * Represents a single column (interview stage) in the Kanban board
 */

import React from 'react';
import { Badge } from 'react-bootstrap';
import { useDrop } from 'react-dnd';
import CandidateCard from './CandidateCard';
import { KanbanColumn as KanbanColumnType } from '../../types/candidate.types';
import { ItemTypes, DragItem, DropCollectedProps } from '../../types/dnd.types';
import './Kanban.css';

interface KanbanColumnProps {
  column: KanbanColumnType;
  onCandidateMove?: (candidateId: number, applicationId: number, sourceStepId: string | number, targetStepId: number) => Promise<void>;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ column, onCandidateMove }) => {
  const [{ isOver, canDrop }, drop] = useDrop<DragItem, void, DropCollectedProps>({
    accept: ItemTypes.CANDIDATE_CARD,
    drop: (item: DragItem) => {
      // Don't do anything if dropped in the same column
      if (item.sourceColumnId === column.stepId.toString()) {
        return;
      }
      
      if (onCandidateMove) {
        // Use the applicationId from the candidate, fallback to candidateId
        const applicationId = item.candidate.applicationId || item.candidate.id;
        // Call the move handler (don't await here, let it handle async)
        onCandidateMove(
          item.candidate.id,
          applicationId,
          item.sourceColumnId,
          column.stepId
        ).catch(err => {
          console.error('Error in drop handler:', err);
        });
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  });

  const columnClasses = `kanban-column ${
    isOver ? 'kanban-column--drop-active' : ''
  } ${
    canDrop && !isOver ? 'kanban-column--can-drop' : ''
  }`;

  return (
    <div ref={drop} className={columnClasses}>
      <div className="column-header">
        <h5 className="column-title">{column.stepName}</h5>
        {column.candidates.length > 0 && (
          <Badge bg="secondary" className="candidate-count">
            {column.candidates.length}
          </Badge>
        )}
      </div>
      <div className="column-content">
        {column.candidates.length === 0 ? (
          <div className="empty-column">
            <p className="text-muted">Sin candidatos</p>
          </div>
        ) : (
          column.candidates.map((candidate) => (
            <CandidateCard 
              key={candidate.id} 
              candidate={candidate} 
              columnId={column.stepId.toString()}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;

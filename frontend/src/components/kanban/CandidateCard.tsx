/**
 * CandidateCard Component
 * Displays a candidate's information within a Kanban column
 */

import React from 'react';
import { Card } from 'react-bootstrap';
import { useDrag } from 'react-dnd';
import ScoreIndicator from './ScoreIndicator';
import { CandidateWithScore } from '../../types/candidate.types';
import { ItemTypes, DragItem, DragCollectedProps } from '../../types/dnd.types';
import './Kanban.css';

interface CandidateCardProps {
  candidate: CandidateWithScore;
  columnId: string;
}

const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, columnId }) => {
  const [{ isDragging }, drag] = useDrag<DragItem, void, DragCollectedProps>({
    type: ItemTypes.CANDIDATE_CARD,
    item: {
      type: ItemTypes.CANDIDATE_CARD,
      candidate: {
        ...candidate,
        applicationId: candidate.applicationId || candidate.id,
      },
      sourceColumnId: columnId,
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const cardClasses = `candidate-card ${isDragging ? 'candidate-card--dragging' : ''}`;

  return (
    <Card ref={drag} className={cardClasses} style={{ cursor: 'move' }}>
      <Card.Body>
        <Card.Title className="candidate-name">
          {candidate.fullName}
        </Card.Title>
        <ScoreIndicator score={candidate.averageScore} />
      </Card.Body>
    </Card>
  );
};

export default CandidateCard;

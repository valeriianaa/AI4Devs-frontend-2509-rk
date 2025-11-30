/**
 * KanbanBoard Component
 * Main container for the Kanban board with multiple columns
 */

import React from 'react';
import { Spinner, Alert } from 'react-bootstrap';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import KanbanColumn from './KanbanColumn';
import { KanbanColumn as KanbanColumnType } from '../../types/candidate.types';
import './Kanban.css';

interface KanbanBoardProps {
  columns: KanbanColumnType[];
  loading?: boolean;
  error?: string | null;
  onCandidateMove?: (candidateId: number, applicationId: number, sourceStepId: string | number, targetStepId: number) => Promise<void>;
}

const KanbanBoard: React.FC<KanbanBoardProps> = ({ columns, loading = false, error = null, onCandidateMove }) => {
  // Loading state
  if (loading) {
    return (
      <div className="kanban-loading">
        <Spinner animation="border" role="status" variant="primary">
          <span className="visually-hidden">Cargando candidatos...</span>
        </Spinner>
        <p className="mt-3">Cargando candidatos...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <Alert variant="warning">
        <Alert.Heading>No se pudieron cargar los candidatos</Alert.Heading>
        <p>{error}</p>
      </Alert>
    );
  }

  // Empty state
  if (columns.length === 0) {
    return (
      <Alert variant="info">
        <p className="mb-0">No hay etapas de entrevista configuradas para esta posición.</p>
      </Alert>
    );
  }

  // Main board render
  return (
    <DndProvider backend={HTML5Backend}>
      <div className="kanban-board-container">
        <div className="kanban-board">
          {columns.map((column) => (
            <KanbanColumn 
              key={column.stepId} 
              column={column} 
              onCandidateMove={onCandidateMove}
            />
          ))}
        </div>
      </div>
    </DndProvider>
  );
};

export default KanbanBoard;

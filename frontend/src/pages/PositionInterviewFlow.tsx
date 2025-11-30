/**
 * PositionInterviewFlow Page
 * Displays the interview flow process for a specific position with Kanban board
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Spinner, Alert, Button } from 'react-bootstrap';
import { ArrowLeft } from 'react-bootstrap-icons';
import { getPositionInterviewFlow, getPositionCandidates, updateCandidateStage } from '../services/positionService';
import { Position, InterviewFlow } from '../types/position.types';
import { Application, KanbanColumn, CandidateWithScore } from '../types/candidate.types';
import KanbanBoard from '../components/kanban/KanbanBoard';

const PositionInterviewFlow: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [position, setPosition] = useState<Position | null>(null);
  const [interviewFlow, setInterviewFlow] = useState<InterviewFlow | null>(null);
  const [kanbanColumns, setKanbanColumns] = useState<KanbanColumn[]>([]);
  const [loading, setLoading] = useState(true);
  const [candidatesLoading, setCandidatesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [candidatesError, setCandidatesError] = useState<string | null>(null);

  /**
   * Handles moving a candidate to a different interview stage
   */
  const handleCandidateMove = async (
    candidateId: number,
    applicationId: number,
    sourceStepId: string | number,
    targetStepId: number
  ) => {
    // Save the original columns for rollback in case of error
    const originalColumns = [...kanbanColumns];
    
    try {
      // Find the candidate to get the correct applicationId
      let movedCandidate: CandidateWithScore | undefined;
      for (const col of originalColumns) {
        const candidate = col.candidates.find(c => c.id === candidateId);
        if (candidate) {
          movedCandidate = candidate;
          // Use the applicationId from the candidate if available
          if (candidate.applicationId) {
            applicationId = candidate.applicationId;
          }
          break;
        }
      }
      
      if (!movedCandidate) {
        throw new Error('Candidato no encontrado');
      }
      
      // Find the target step name for the API call
      const targetColumn = kanbanColumns.find(col => col.stepId === targetStepId);
      if (!targetColumn) {
        throw new Error('Columna de destino no encontrada');
      }
    
      // Optimistic update: Update UI immediately
      const updatedColumns: KanbanColumn[] = kanbanColumns.map(col => {
        // Remove from source column
        if (col.stepId.toString() === sourceStepId.toString()) {
          return {
            ...col,
            candidates: col.candidates.filter(c => c.id !== candidateId)
          };
        }
        // Add to target column
        if (col.stepId === targetStepId) {
          return {
            ...col,
            candidates: [...col.candidates, {
              ...movedCandidate!,
              currentInterviewStep: targetStepId
            }]
          };
        }
        return col;
      });
      
      setKanbanColumns(updatedColumns);
      
      // Make API call to update on backend
      await updateCandidateStage(candidateId, applicationId, targetStepId);
    } catch (error) {
      // Rollback to original state on error
      setKanbanColumns(originalColumns);
      
      // Show error to user
      setCandidatesError(
        error instanceof Error ? error.message : 'Error al mover el candidato'
      );
      
      // Clear error after 5 seconds
      setTimeout(() => setCandidatesError(null), 5000);
    }
  };

  /**
   * Builds Kanban columns from interview flow and applications
   */
  const buildKanbanColumns = (
    flow: InterviewFlow,
    applications: Application[]
  ): KanbanColumn[] => {
    // Handle empty or missing interview steps
    if (!flow || !flow.interviewSteps || flow.interviewSteps.length === 0) {
      // Create a single default column with all candidates
      return [{
        stepId: 1,
        stepName: 'Candidatos',
        orderIndex: 1,
        candidates: applications.map(app => ({
          id: app.candidate.id,
          firstName: app.candidate.firstName,
          lastName: app.candidate.lastName,
          fullName: `${app.candidate.firstName} ${app.candidate.lastName}`.trim(),
          currentInterviewStep: app.currentInterviewStep,
          averageScore: app.candidate.averageScore || 0,
          applicationId: app.id,
        }))
      }];
    }

    // Sort interview steps by order
    const sortedSteps = [...flow.interviewSteps].sort((a, b) => a.orderIndex - b.orderIndex);

    // Create columns for each interview step
    const columns: KanbanColumn[] = sortedSteps.map((step) => ({
      stepId: step.id,
      stepName: step.name,
      orderIndex: step.orderIndex,
      candidates: [],
    }));

    // Distribute candidates into columns based on their current interview step
    applications.forEach((app) => {
      // Try to find column by step ID (if currentInterviewStep is a number)
      let column = columns.find((col) => col.stepId === app.currentInterviewStep);
      
      // If not found and currentInterviewStep is a string, try to match by name
      if (!column && typeof app.currentInterviewStep === 'string') {
        const currentStep: string = app.currentInterviewStep as string;
        const stepName = currentStep.toLowerCase();
        
        column = columns.find((col) => {
          const colName = col.stepName.toLowerCase();
          return colName === stepName || colName.includes(stepName) || stepName.includes(colName);
        });
      }
      
      // If still not found, add to first column as fallback
      if (!column && columns.length > 0) {
        column = columns[0];
      }
      
      if (column && app.candidate) {
        const candidateCard = {
          id: app.candidate.id,
          firstName: app.candidate.firstName,
          lastName: app.candidate.lastName,
          fullName: `${app.candidate.firstName} ${app.candidate.lastName}`.trim(),
          currentInterviewStep: app.currentInterviewStep,
          averageScore: app.candidate.averageScore || 0,
          applicationId: app.id,
        };
        
        column.candidates.push(candidateCard);
      }
    });

    return columns;
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!id) {
        setError('ID de posición no válido');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // Fetch position and interview flow
        const data = await getPositionInterviewFlow(Number(id));
        setPosition(data.position);
        setInterviewFlow(data.interviewFlow);

        // Fetch candidates for this position
        setCandidatesLoading(true);
        setCandidatesError(null);
        
        try {
          const applications = await getPositionCandidates(Number(id));
          const columns = buildKanbanColumns(data.interviewFlow, applications);
          setKanbanColumns(columns);
        } catch (candidateErr) {
          setCandidatesError(
            candidateErr instanceof Error ? candidateErr.message : 'Error al cargar candidatos'
          );
          // Still build empty columns
          const emptyColumns = data.interviewFlow.interviewSteps
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map((step) => ({
              stepId: step.id,
              stepName: step.name,
              orderIndex: step.orderIndex,
              candidates: [],
            }));
          setKanbanColumns(emptyColumns);
        } finally {
          setCandidatesLoading(false);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar los datos');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleGoBack = () => {
    navigate('/positions');
  };

  // Loading state
  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <Spinner animation="border" role="status" variant="primary">
          <span className="visually-hidden">Cargando...</span>
        </Spinner>
        <p className="mt-3">Cargando información del proceso...</p>
      </Container>
    );
  }

  // Error state
  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <hr />
          <div className="d-flex justify-content-end">
            <Button onClick={handleGoBack} variant="outline-danger">
              Volver a Posiciones
            </Button>
          </div>
        </Alert>
      </Container>
    );
  }

  // Success state - Display page with Kanban board
  return (
    <Container fluid className="mt-4 px-4">
      {/* Header with back button */}
      <div className="d-flex align-items-center mb-4">
        <Button 
          variant="outline-secondary" 
          onClick={handleGoBack}
          className="me-3"
          aria-label="Volver a posiciones"
        >
          <ArrowLeft size={20} />
        </Button>
        <h1 className="mb-0">{position?.title} Position</h1>
      </div>

      {/* Kanban Board */}
      <KanbanBoard 
        columns={kanbanColumns} 
        loading={candidatesLoading}
        error={candidatesError}
        onCandidateMove={handleCandidateMove}
      />
    </Container>
  );
};

export default PositionInterviewFlow;

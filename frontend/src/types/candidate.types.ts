/**
 * TypeScript type definitions for Candidate and Application entities
 * These types align with the backend Prisma schema
 */

export interface Candidate {
  id: number;
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  phone?: string;
  address?: string;
  currentInterviewStep?: number | string;
  averageScore?: number;
}

export interface Application {
  id: number;
  positionId: number;
  candidateId: number;
  applicationDate: string;
  currentInterviewStep: number;
  notes?: string;
  candidate: Candidate;
  averageScore?: number;
}

export interface CandidateWithScore {
  id: number;
  fullName: string;
  firstName: string;
  lastName: string;
  currentInterviewStep: number;
  averageScore: number;
  applicationId?: number;
}

export interface KanbanColumn {
  stepId: number;
  stepName: string;
  orderIndex: number;
  candidates: CandidateWithScore[];
}

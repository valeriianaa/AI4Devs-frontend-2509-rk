/**
 * TypeScript type definitions for Position and Interview Flow entities
 * These types align with the backend Prisma schema
 */

export interface Position {
  id: number;
  title: string;
  description: string;
  status: string;
  isVisible: boolean;
  location: string;
  jobDescription: string;
  requirements?: string;
  responsibilities?: string;
  salaryMin?: number;
  salaryMax?: number;
  employmentType?: string;
  benefits?: string;
  companyDescription?: string;
  applicationDeadline?: string;
  contactInfo?: string;
  companyId: number;
  interviewFlowId: number;
}

export interface InterviewType {
  id: number;
  name: string;
  description?: string;
}

export interface InterviewStep {
  id: number;
  interviewFlowId: number;
  interviewTypeId: number;
  name: string;
  orderIndex: number;
  interviewType?: InterviewType;
}

export interface InterviewFlow {
  id: number;
  description: string;
  interviewSteps: InterviewStep[];
}

export interface PositionWithInterviewFlow {
  position: Position;
  interviewFlow: InterviewFlow;
}

// API Response types
export interface GetPositionInterviewFlowResponse {
  position: Position;
  interviewFlow: InterviewFlow;
}

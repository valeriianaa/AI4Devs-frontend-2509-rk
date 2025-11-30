/**
 * Position Service
 * Handles all API calls related to positions and interview flows
 */

import { GetPositionInterviewFlowResponse, Position } from '../types/position.types';
import { Application } from '../types/candidate.types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

/**
 * Fetches a position's interview flow details
 * @param positionId - The ID of the position
 * @returns Promise containing position and interview flow data
 * @throws Error if the request fails
 */
export const getPositionInterviewFlow = async (
  positionId: number
): Promise<GetPositionInterviewFlowResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/position/${positionId}/interviewflow`);
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Posición no encontrada');
      }
      throw new Error('Error al cargar el flujo de entrevistas');
    }
    
    const data = await response.json();
    
    // Transform backend response to match frontend expectations
    return {
      position: {
        id: positionId,
        title: data.interviewFlow.positionName,
        description: '',
        status: 'OPEN',
        isVisible: true,
        location: '',
        jobDescription: '',
        companyId: 1,
        interviewFlowId: data.interviewFlow.interviewFlow.id,
      } as Position,
      interviewFlow: data.interviewFlow.interviewFlow
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Error inesperado al cargar los datos');
  }
};

/**
 * Fetches all positions
 * @returns Promise containing array of positions
 * @throws Error if the request fails
 */
export const getPositions = async (): Promise<Position[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/positions`);
    
    if (!response.ok) {
      throw new Error('Error al cargar las posiciones');
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Error inesperado al cargar las posiciones');
  }
};

/**
 * Fetches all candidates for a specific position
 * @param positionId - The ID of the position
 * @returns Promise containing array of applications with candidate details
 * @throws Error if the request fails
 */
export const getPositionCandidates = async (
  positionId: number
): Promise<Application[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/position/${positionId}/candidates`);
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Candidatos no encontrados');
      }
      throw new Error('Error al cargar los candidatos');
    }
    
    const data = await response.json();
    
    // Handle both response formats:
    // Format 1: Direct array [{ fullName, ... }]
    // Format 2: Wrapped in object { value: [...], Count: N }
    let candidatesArray: any[];
    
    if (Array.isArray(data)) {
      candidatesArray = data;
    } else if (data.value && Array.isArray(data.value)) {
      candidatesArray = data.value;
    } else {
      return [];
    }
    
    if (candidatesArray.length === 0) {
      return [];
    }
    
    const applications = candidatesArray.map((item: any) => {
      // Split fullName into firstName and lastName
      const nameParts = item.fullName ? item.fullName.split(' ') : ['Unknown'];
      const firstName = nameParts[0] || 'Unknown';
      const lastName = nameParts.slice(1).join(' ') || '';
      
      return {
        id: item.applicationId || item.id,
        candidateId: item.id,
        positionId: positionId,
        currentInterviewStep: item.currentInterviewStep,
        applicationDate: new Date().toISOString(),
        candidate: {
          id: item.id,
          firstName: firstName,
          lastName: lastName,
          fullName: item.fullName,
          email: item.email || '',
          currentInterviewStep: item.currentInterviewStep,
          averageScore: item.averageScore || 0,
          applicationId: item.applicationId || item.id
        }
      } as Application;
    });
    
    return applications;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Error inesperado al cargar los candidatos');
  }
};

/**
 * Updates a candidate's current interview stage
 * @param candidateId - The ID of the candidate
 * @param applicationId - The ID of the application
 * @param newInterviewStep - The ID of the new interview step
 * @returns Promise that resolves when the update is complete
 * @throws Error if the request fails
 */
export const updateCandidateStage = async (
  candidateId: number,
  applicationId: number,
  newInterviewStep: number
): Promise<void> => {
  try {
    const url = `${API_BASE_URL}/candidates/${candidateId}/stage`;
    const payload = {
      applicationId: applicationId.toString(),
      currentInterviewStep: newInterviewStep.toString()
    };
    
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { message: errorText };
      }
      
      if (response.status === 404) {
        throw new Error('Candidato no encontrado');
      }
      throw new Error(errorData.message || 'Error al actualizar la etapa del candidato');
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Error inesperado al actualizar la etapa');
  }
};

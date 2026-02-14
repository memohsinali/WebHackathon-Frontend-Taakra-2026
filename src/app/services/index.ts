// Export all services
export { default as authService } from './auth.service';
export { default as categoriesService } from './categories.service';
export { default as competitionsService } from './competitions.service';
export { default as registrationsService } from './registrations.service';
export { default as adminService } from './admin.service';
export { default as chatService } from './chat.service';

// Export types
export type { LoginData, SignupData, AuthResponse, UserResponse } from './auth.service';
export type { Category, CreateCategoryData } from './categories.service';
export type { Competition, CreateCompetitionData, CompetitionFilters } from './competitions.service';
export type { Registration, CreateRegistrationData, TeamMember } from './registrations.service';
export type { AdminStats, User } from './admin.service';
export type { Message, Conversation } from './chat.service';

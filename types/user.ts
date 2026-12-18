// Profile
export interface ProfileInput {
  firstName: string;
  lastName: string;
  headline: string;
  about: string;
  location: string;
}

export interface ExperienceInput {
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface EducationInput {
  school: string;
  degree: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Experience extends ExperienceInput {
  id: string;
}

export interface Education extends EducationInput {
  id: string;
}

export interface User extends ProfileInput {
  id: string;
  avatarUrl: string;
  coverUrl: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  createdAt: string;
}

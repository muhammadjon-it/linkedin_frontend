export const workArrangements = ["Remote", "Office", "Hybrid"] as const;

export type WorkArrangement = (typeof workArrangements)[number];
export type EmploymentType = "Full-time" | "Part-time" | "Internship";

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: WorkArrangement | null;
  employmentType: EmploymentType | null;
  description: string;
  requirements: string[];
  createdAt: string;
  applied: boolean;
}

export interface JobApplication {
  id: string;
  jobId: string;
  userId: string;
  coverLetter: string;
  cvUrl: string;
  createdAt: string;
}

export interface ApplicationInput {
  coverLetter?: string;
  cvUrl?: string;
}

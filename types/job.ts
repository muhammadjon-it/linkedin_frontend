export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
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

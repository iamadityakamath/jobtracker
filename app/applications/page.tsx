import { JobApplicationList } from "@/components/job-application-list";

export default function ApplicationsPage() {
  return (
    <main className="flex-1 overflow-auto bg-white h-screen">
      <JobApplicationList />
    </main>
  );
} 
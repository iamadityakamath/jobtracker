"use client"

import { useState, useEffect } from "react"
import { KanbanBoard } from "@/components/kanban-board"
import { AddApplicationDialog } from "@/components/add-application-dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export interface JobApplication {
  id: string
  _id?: string
  site?: string
  job_url?: string
  job_url_direct?: string
  title?: string
  company: string
  location?: string
  date_posted?: string
  job_type?: string
  is_remote?: boolean | string
  job_level?: string
  job_function?: string
  company_industry?: string
  company_url?: string
  time?: string
  emails?: string | null
  jobDescription: string
  notes: string
  status: "to-apply" | "applied" | "interview" | "offer"
  createdAt: Date
}

export function JobApplicationList() {
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch("http://127.0.0.1:8000/get_job_applications_data")
        if (!res.ok) throw new Error("Failed to fetch job applications")
        const data = await res.json()
        if (data.status !== "success" || typeof data.data !== "object") {
          throw new Error("Invalid API response")
        }
        // Flatten columns into a single array, mapping API fields to JobApplication
        const allApplications: JobApplication[] = []
        const statusMap: Record<string, JobApplication["status"]> = {
          "To_Apply": "to-apply",
          "Applied": "applied",
          "Interview": "interview",
          "Offer": "offer",
        }
        Object.entries(data.data).forEach(([column, jobs]) => {
          if (Array.isArray(jobs)) {
            jobs.forEach((job: any) => {
              // Use job.column if present, otherwise use the column from the API grouping
              const jobColumn = job.column || column;
              allApplications.push({
                id: job.id || Math.random().toString(),
                _id: job._id,
                site: job.site,
                job_url: job.job_url,
                job_url_direct: job.job_url_direct,
                title: job.title,
                company: job.company,
                location: job.location,
                date_posted: job.date_posted,
                job_type: job.job_type,
                is_remote: job.is_remote,
                job_level: job.job_level,
                job_function: job.job_function,
                company_industry: job.company_industry,
                company_url: job.company_url,
                time: job.time,
                emails: job.emails,
                jobDescription: job.jobDescription || "", // will be fetched on demand
                notes: job.notes || "",
                status: statusMap[jobColumn] || "to-apply",
                createdAt: job.createdAt ? new Date(job.createdAt) : new Date(),
              })
            })
          }
        })
        setApplications(allApplications)
      } catch (err: any) {
        setError(err.message || "Unknown error")
      } finally {
        setLoading(false)
      }
    }
    fetchApplications()
  }, [])

  const handleAddApplication = (newApplication: Omit<JobApplication, "id" | "createdAt">) => {
    const application: JobApplication = {
      ...newApplication,
      id: Date.now().toString(),
      createdAt: new Date(),
    }
    setApplications((prev) => [...prev, application])
  }

  const handleUpdateApplication = (updatedApplication: JobApplication) => {
    setApplications((prev) => prev.map((app) => (app.id === updatedApplication.id ? updatedApplication : app)))
  }

  const handleDeleteApplication = (id: string) => {
    setApplications((prev) => prev.filter((app) => app.id !== id))
  }

  const handleEditFromModal = (application: JobApplication) => {
    // This will be handled by opening the edit dialog
    // You can implement this functionality as needed
  }

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-gray-200 p-6 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-black">Job Applications</h2>
          <p className="text-gray-600 mt-1">Track your job application progress</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} className="bg-black text-white hover:bg-gray-800">
          <Plus className="h-4 w-4 mr-2" />
          Add Application
        </Button>
      </div>
      {loading ? (
        <div className="flex-1 flex items-center justify-center text-gray-500">Loading...</div>
      ) : error ? (
        <div className="flex-1 flex items-center justify-center text-red-500">{error}</div>
      ) : (
        <div className="flex-1 overflow-hidden">
          <KanbanBoard
            applications={applications}
            onUpdateApplication={handleUpdateApplication}
            onDeleteApplication={handleDeleteApplication}
          />
        </div>
      )}
      <AddApplicationDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddApplication={handleAddApplication}
      />
    </div>
  )
}
